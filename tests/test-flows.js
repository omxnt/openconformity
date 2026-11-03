/**
 * Exercises the flow logic that needs no page, over a live store with a
 * stub editor and dialogs that refuse to exist: the landing's one-action
 * project creation, the pristine creation collapsing on cancel,
 * new-related committing as one step, activation, and the refusals told
 * in passing. The dialogs themselves are checked in the browser; the
 * pure derivations live in test-queries. Run from this directory.
 */

import './shim.js';
import { createFlows } from '../app/modules/flows.js';
import { createStore } from '../app/modules/store.js';
import { createModel, addEntity, addFolder, relate, nodeOf, childrenOf, setProjectAttribute, updateEntity, renameProject } from '../app/modules/model.js';
import { serialise } from '../app/modules/files.js';
import { ok, equal, deepEqual, summary } from './harness.js';
import { fakeStorage, stubEditor, fakeDocument } from './helpers.js';
import { memoryRetention } from '../app/modules/retention.js';

/** Dialogs that fail the test if anything asks: these flows must not prompt. */
const noDialogs = {
  confirm() {
    throw new Error('a dialog was asked');
  },
  prompt() {
    throw new Error('a dialog was asked');
  },
  open() {
    throw new Error('a dialog was asked');
  },
  toast() {
    // A toast is a remark, not a question.
  },
};

function flowsOver(store) {
  return createFlows({
    store,
    overlay: {},
    dialogs: noDialogs,
    editor: stubEditor(),
    fileInput: null,
  });
}

// --- V-TST-040 The landing, one action to a project (F-APP-002) --------------

{
  const store = createStore({ storage: fakeStorage() });
  const flows = flowsOver(store);
  equal(store.hasProject(), false, 'the session starts with no project');
  await flows.newProject();
  equal(store.hasProject(), true, 'New lands in a working project in one action, no prompt, no form');
  equal(store.model().name, '', 'unconfigured, its name empty as ever');
  equal(store.dirty(), false, 'standing saved');
}

// --- V-TST-041 A pristine creation collapses on cancel (F-MOD-001, F-MOD-004) ---

{
  const store = createStore({ storage: fakeStorage() });
  const flows = flowsOver(store);
  store.replaceProject(createModel());
  store.commit((model) => addFolder(model, 'Zone'));
  store.select('F-1');

  await flows.createEntity('ELM');
  ok(nodeOf(store.model(), 'ELM-001') !== null, 'the creation exists');
  equal(nodeOf(store.model(), 'ELM-001').parent, 'F-1', 'filed into the selected container');
  equal(store.selection(), 'ELM-001', 'and selected');

  await flows.cancelEdit();
  equal(nodeOf(store.model(), 'ELM-001'), null, 'cancel removes the pristine creation');
  equal(store.canRedo(), false, 'and leaves no history residue');
  equal(store.canUndo(), true, 'while the change before it still undoes');
  store.undo();
  equal(store.model().nodes.size, 0, 'to the empty project');
}

// --- V-TST-042 A saved-once entity survives cancel (F-MOD-004) ---------------

{
  const store = createStore({ storage: fakeStorage() });
  const flows = flowsOver(store);
  store.replaceProject(createModel());

  await flows.createEntity('ELM');
  flows.saveEdit('ELM-001', { title: 'Kept' });
  await flows.cancelEdit();
  ok(nodeOf(store.model(), 'ELM-001') !== null, 'the moment an entity has been saved once, Cancel keeps it');
  equal(nodeOf(store.model(), 'ELM-001').attributes.title, 'Kept', 'with what was saved');
}

// --- V-TST-043 The collapse falls back to one step when history moved (F-MOD-008) ---

{
  const store = createStore({ storage: fakeStorage() });
  const flows = flowsOver(store);
  store.replaceProject(createModel());

  await flows.createEntity('ELM');
  store.commit((model) => addEntity(model, 'HAZ'));
  await flows.cancelEdit();
  equal(nodeOf(store.model(), 'ELM-001'), null, 'the pristine creation still leaves');
  ok(nodeOf(store.model(), 'HAZ-001') !== null, 'later work stays');
  store.undo();
  ok(nodeOf(store.model(), 'ELM-001') !== null, 'removed as one step: one undo restores it');
}

// --- V-TST-044 New related, one entry, and cancel removes both (F-MOD-001, F-MOD-002) ---

{
  const store = createStore({ storage: fakeStorage() });
  const flows = flowsOver(store);
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'ELM'));
  store.select('ELM-001');

  await flows.createRelated('ELM-001', 'HAZ', { typeId: 'elm-exhibits-haz', direction: 'outgoing' });
  ok(nodeOf(store.model(), 'HAZ-001') !== null, 'the related entity exists, born empty');
  equal(nodeOf(store.model(), 'HAZ-001').parent, 'ELM-001', 'filed inside its source');
  equal(store.model().relationships.size, 1, 'with its relationship');
  equal(store.selection(), 'HAZ-001', 'and the editor opens on it');

  store.undo();
  equal(nodeOf(store.model(), 'HAZ-001'), null, 'one history entry: one undo removes the entity');
  equal(store.model().relationships.size, 0, 'and its relationship');
  store.redo();
  equal(store.model().relationships.size, 1, 'one redo returns both');
  flows.saveEdit('HAZ-001', { title: 'Hazard' });

  await flows.createRelated('ELM-001', 'ELM', { typeId: 'elm-decomposes-into-elm', direction: 'incoming' });
  deepEqual(
    [...store.model().relationships.values()].find((held) => held.type === 'elm-decomposes-into-elm'),
    { type: 'elm-decomposes-into-elm', source: 'ELM-002', target: 'ELM-001' },
    'an incoming form makes the new entity the source'
  );
  await flows.cancelEdit();
  equal(nodeOf(store.model(), 'ELM-002'), null, 'cancel removes the entity');
  equal(store.model().relationships.size, 1, 'and its relationship, leaving the earlier one');
  equal(store.canRedo(), false, 'with no residue');
}

// --- V-TST-045 Activation and the pointerless filing path (F-WSP-004, N-ACC-003) ---

{
  const store = createStore({ storage: fakeStorage() });
  const asked = [];
  const dialogs = {
    confirm: async () => true,
    prompt: async (spec) => {
      asked.push(['prompt', spec.title]);
      return null;
    },
    choose: async (spec) => {
      asked.push(['choose', spec.title]);
      return '0';
    },
    open: async () => null,
  };
  let editsBegun = 0;
  const editor = {
    endEdit() {},
    beginEdit() {
      editsBegun += 1;
    },
    hasUnconfirmedEdit: () => false,
    editing: () => false,
  };
  const flows = createFlows({ store, overlay: {}, dialogs, editor, fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addFolder(model, 'Zone'));
  store.commit((model) => addEntity(model, 'ELM'));
  store.commit((model) => addEntity(model, 'HAZ'));

  await flows.activateNode('ELM-001');
  equal(store.selection(), 'ELM-001', 'activation selects first');
  equal(editsBegun, 1, 'an entity activates into the editor');

  await flows.activateNode('F-1');
  deepEqual(asked.pop(), ['prompt', 'Rename folder'], 'a folder activates into its name');

  await flows.activateNode(null);
  equal(editsBegun, 2, 'the project row activates into the editor, like an entity');

  store.select('ELM-001');
  flows.cutSelection();
  store.select('F-1');
  flows.pasteHeld();
  equal(nodeOf(store.model(), 'ELM-001').parent, 'F-1', 'the keyboard files by cut and paste, which took over from Move to');
  flows.selectBelow('F-1');
  deepEqual(store.selected(), ['F-1', 'ELM-001'], 'select subtree takes a row with everything under it');
  equal(store.isExpanded('F-1'), true, 'opened so the selection is in view');
}

// --- Refusals are told in passing (no requirement) ---------------------------------

{
  const store = createStore({ storage: fakeStorage() });
  const toasts = [];
  const dialogs = {
    confirm: async () => true,
    prompt: async () => null,
    choose: async () => null,
    open: async () => null,
    toast: (title, message) => toasts.push([title, message]),
  };
  const flows = createFlows({
    store,
    overlay: {},
    dialogs,
    editor: stubEditor(),
    fileInput: null,
  });
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'ELM'));
  store.commit((model) => addEntity(model, 'HAZ'));
  store.commit((model) => addEntity(model, 'HAZ'));

  flows.fileNode('ELM-001', null);
  equal(toasts.length, 1, 'a refused move is told in passing');
  equal(toasts[0][0], 'Could not move', 'named for what it is');
  ok(toasts[0][1].length > 0, 'with the model’s own reason');

  toasts.length = 0;
  flows.fileNode('HAZ-001', 'ELM-001');
  equal(toasts.length, 0, 'a move that goes through says nothing');

  store.commit((model) => relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-002'));
  store.beginPicking('ELM-001');
  flows.completeRelate('ELM-001', [
    { id: 'HAZ-001', form: null },
    { id: 'HAZ-002', form: null },
  ]);
  equal(store.model().relationships.size, 2, 'the picks the model still allows are made');
  equal(store.picker(), null, 'and Done ends the picking: the panel is gone, the flow closes the mode');
  deepEqual(
    toasts.pop(),
    ['Could not add 1 relationship', 'HAZ-002 is already related to ELM-001.'],
    'and the shortfall is told in passing, with the model\'s own reason'
  );

  await flows.createRelated('ELM-001', 'ELM', { typeId: 'elm-exhibits-haz', direction: 'outgoing' });
  deepEqual(toasts.pop()?.[0], 'Could not add the relationship', 'an inadmissible new-related form is told too');
}

// --- V-TST-046 The project saves like an entity (F-MOD-004) ------------------

{
  const store = createStore({ storage: fakeStorage() });
  const flows = flowsOver(store);
  store.replaceProject(createModel());
  equal(await flows.saveProjectEdit({ name: '  Mixer line  ', description: 'A machine' }), true, 'the project draft applies');
  equal(store.model().name, 'Mixer line', 'the name goes to the model itself, trimmed');
  deepEqual(store.model().attributes, { description: 'A machine' }, 'everything else goes to the attribute bag');
  store.undo();
  equal(store.model().name, '', 'one commit: one undo returns both');
  deepEqual(store.model().attributes, {}, 'the bag with it');
}

// --- V-TST-047 Escape leaves the edit, asking only when it costs (F-MOD-004) ---

{
  const store = createStore({ storage: fakeStorage() });
  let ended = 0;
  const editor = { endEdit() { ended += 1; }, beginEdit() {}, hasUnconfirmedEdit: () => false, editing: () => true };
  const flows = createFlows({ store, overlay: {}, dialogs: noDialogs, editor, fileInput: null });
  store.replaceProject(createModel());
  await flows.escapeEdit();
  equal(ended, 1, 'a clean draft cancels silently: no dialog is asked');
}

{
  const store = createStore({ storage: fakeStorage() });
  let ended = 0;
  const asked = [];
  const editor = { endEdit() { ended += 1; }, beginEdit() {}, hasUnconfirmedEdit: () => true, editing: () => true };
  const dialogs = {
    confirm(question) {
      asked.push(question.title);
      return Promise.resolve(false);
    },
    toast() {},
  };
  const flows = createFlows({ store, overlay: {}, dialogs, editor, fileInput: null });
  store.replaceProject(createModel());
  await flows.escapeEdit();
  deepEqual(asked, ['Discard the changes?'], 'a dirty draft gets the standard discard question');
  equal(ended, 0, 'declining keeps editing');
  dialogs.confirm = () => Promise.resolve(true);
  await flows.escapeEdit();
  equal(ended, 1, 'accepting discards the draft');
}

{
  const store = createStore({ storage: fakeStorage() });
  let ended = 0;
  const editor = { endEdit() { ended += 1; }, beginEdit() {}, hasUnconfirmedEdit: () => false, editing: () => false };
  const flows = createFlows({ store, overlay: {}, dialogs: noDialogs, editor, fileInput: null });
  await flows.escapeEdit();
  equal(ended, 0, 'with no edit open, Escape passes by');
}

// --- V-TST-195 Selecting several rows passes the draft guard (F-WSP-012, F-MOD-004) ---

{
  const store = createStore({ storage: fakeStorage() });
  const asked = [];
  let answer = false;
  const editor = { endEdit() {}, beginEdit() {}, hasUnconfirmedEdit: () => true, editing: () => true };
  const dialogs = { confirm: async (question) => { asked.push(question.title); return answer; }, toast() {} };
  const flows = createFlows({ store, overlay: {}, dialogs, editor, fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'ELM'));
  store.commit((model) => addEntity(model, 'ELM'));
  store.select('ELM-001');
  equal(await flows.selectRows(['ELM-001', 'ELM-002'], 'ELM-002'), false, 'a range over a dirty draft asks and lands nothing when declined');
  deepEqual([asked, store.selected()], [['Discard the changes?'], ['ELM-001']], 'with the standard question');
  answer = true;
  equal(await flows.selectRows(['ELM-001', 'ELM-002'], 'ELM-002'), true, 'accepting lands the range');
  deepEqual(store.selected(), ['ELM-001', 'ELM-002'], 'both rows selected');
  equal(await flows.toggleRow('ELM-001'), true, 'a toggle passes the same guard');
  deepEqual(store.selected(), ['ELM-002'], 'and removes the row');
}

// --- V-TST-196 A bulk edit sets the filled fields on every entity of the type (F-MOD-012, F-MOD-004, N-SEC-005) ---

{
  const store = createStore({ storage: fakeStorage() });
  const toasts = [];
  const asked = [];
  let answer = true;
  const dialogs = { confirm: async (question) => { asked.push(question); return answer; }, toast: (title, message, action) => toasts.push([title, message, action]) };
  const flows = createFlows({ store, overlay: {}, dialogs, editor: stubEditor(), fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'ESR', { attributes: { title: 'Noise', rationale: 'Own words' } }));
  store.commit((model) => addEntity(model, 'ESR', { attributes: { title: 'Guards' } }));
  store.commit((model) => addEntity(model, 'HAZ', { attributes: { title: 'Crush' } }));
  equal(flows.bulkType(['ESR-001', 'ESR-002']), 'ESR', 'two requirements are one type');
  equal(flows.bulkType(['ESR-001', 'HAZ-001']), null, 'a requirement and a hazard are not');
  equal(await flows.saveBulkEdit('ESR', ['ESR-001', 'ESR-002'], { applicable: 'No', notes: 'Set together' }), true, 'the filled fields apply');
  deepEqual(nodeOf(store.model(), 'ESR-001').attributes, { title: 'Noise', rationale: 'Own words', applicable: 'No', notes: 'Set together' }, 'on the first, the untouched fields as they were');
  deepEqual(nodeOf(store.model(), 'ESR-002').attributes, { title: 'Guards', applicable: 'No', notes: 'Set together' }, 'and on the second');
  equal(toasts.at(-1)?.[0], 'Applicable and Notes set on 2 essential requirements', 'the toast names what was set on how many');
  equal(toasts.at(-1)?.[2]?.label, 'Undo', 'and offers Undo');
  toasts.at(-1)[2].onPick();
  deepEqual(nodeOf(store.model(), 'ESR-002').attributes, { title: 'Guards' }, 'which returns both as one step');
  equal(await flows.saveBulkEdit('ESR', ['ESR-001', 'ESR-002'], {}), true, 'nothing filled applies nothing');
  equal(asked.length, 0, 'and no question was asked so far');
  store.commit((model) => addEntity(model, 'SCN', { attributes: { title: 'Fall', initialSeverity: 'Serious' } }));
  store.commit((model) => addEntity(model, 'SCN', { attributes: { title: 'Trip' } }));
  store.commit((model) => setProjectAttribute(model, 'estimationMethod', 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)'));
  answer = false;
  equal(await flows.saveBulkEdit('SCN', ['SCN-001', 'SCN-002'], { initialSeverity: 'Minor' }), true, 'a filled field under the choice in force asks nothing');
  equal(asked.length, 0, 'since nothing is hidden by it');
}

// --- V-TST-197 Delete, cut, copy and paste act on the set (F-WSP-012, F-MOD-005, F-WSP-010, F-WSP-011) ---

{
  const store = createStore({ storage: fakeStorage() });
  const asked = [];
  const dialogs = { confirm: async (question) => { asked.push(question); return true; }, toast() {} };
  const flows = createFlows({ store, overlay: {}, dialogs, editor: stubEditor(), fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addFolder(model, 'Zone'));
  store.commit((model) => addEntity(model, 'ELM', { parent: 'F-1' }));
  store.commit((model) => addEntity(model, 'HAZ', { parent: 'ELM-001' }));
  store.commit((model) => addEntity(model, 'HAZ', { parent: 'F-1' }));
  store.commit((model) => addFolder(model, 'Other'));
  store.selectMany(['HAZ-001', 'ELM-001', 'HAZ-002'], 'HAZ-002');
  flows.cutSelection();
  deepEqual(store.cut(), ['HAZ-001', 'ELM-001', 'HAZ-002'], 'cut marks the set');
  store.select('F-2');
  flows.pasteHeld();
  deepEqual([nodeOf(store.model(), 'ELM-001').parent, nodeOf(store.model(), 'HAZ-002').parent, nodeOf(store.model(), 'HAZ-001').parent], ['F-2', 'F-2', 'ELM-001'], 'paste files the rows in tree order, a row carried by its cut ancestor left where it is');
  deepEqual(childrenOf(store.model(), 'F-2').map((node) => node.id), ['ELM-001', 'HAZ-002'], 'in the order the tree showed them');
  deepEqual(store.cut(), [], 'and forgets the cut');
  store.undo();
  equal(nodeOf(store.model(), 'ELM-001').parent, 'F-1', 'one undo returns the whole paste');
  store.selectMany(['ELM-001', 'HAZ-002'], 'HAZ-002');
  flows.copySelection();
  store.select('F-2');
  flows.pasteHeld();
  deepEqual(childrenOf(store.model(), 'F-2').map((node) => node.type), ['ELM', 'HAZ'], 'a copied set pastes as copies in tree order');
  equal(childrenOf(store.model(), childrenOf(store.model(), 'F-2')[0].id).length, 0, 'an entity copied alone, what was filed under it left');
  deepEqual(store.selected().length, 2, 'the copies selected');
  store.undo();
  store.selectMany(['F-1', 'HAZ-002'], 'F-1');
  flows.copySelection();
  store.select('F-2');
  flows.pasteHeld();
  const zone = childrenOf(store.model(), 'F-2');
  deepEqual([zone.length, zone[0].kind, childrenOf(store.model(), zone[0].id).length], [1, 'folder', 2], 'a copied folder brings its contents, and a marked row inside it is carried by the copy rather than copied twice');
  store.undo();
  store.selectMany(['ELM-001', 'HAZ-001'], 'ELM-001');
  flows.copySelection();
  store.select('F-2');
  flows.pasteHeld();
  const copies = childrenOf(store.model(), 'F-2');
  deepEqual([copies.map((node) => node.type), childrenOf(store.model(), copies[0].id).map((node) => node.type)], [['ELM'], ['HAZ']], 'a selected child lands under the copy of its selected parent');
  store.undo();
  store.commit((model) => relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-001'));
  store.commit((model) => relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-002'));
  const before = store.model().relationships.size;
  store.selectMany(['ELM-001', 'HAZ-001'], 'ELM-001');
  flows.copySelection();
  store.select('F-2');
  flows.pasteHeld();
  const pair = childrenOf(store.model(), 'F-2');
  const copiedElement = pair.find((node) => node.type === 'ELM');
  const copiedHazard = childrenOf(store.model(), copiedElement.id)[0];
  const made = [...store.model().relationships.values()].filter((held) => held.source === copiedElement.id);
  deepEqual(made.map((held) => [held.type, held.target]), [['elm-exhibits-haz', copiedHazard.id]], 'a relationship whose both ends were copied travels between the copies');
  equal(store.model().relationships.size, before + 1, 'and the one to the hazard left behind does not');
  store.undo();
  equal(store.model().relationships.size, before, 'one undo removes the copies with their relationship');
  store.selectMany(['HAZ-001'], 'HAZ-001');
  flows.copySelection();
  store.select('F-2');
  flows.pasteHeld();
  equal(store.model().relationships.size, before, 'a hazard copied alone brings no relationship, since its element was not copied');
  store.undo();
  store.selectMany(['ELM-001', 'HAZ-002'], 'HAZ-002');
  globalThis.document = fakeDocument();
  await flows.deleteSelection();
  delete globalThis.document;
  equal(asked.at(-1).title, 'Delete 2 rows?', 'deleting a set asks once with the count');
  ok(asked.at(-1).message.startsWith('2 entities are deleted'), `naming the entities that go: ${asked.at(-1).message}`);
  deepEqual(['ELM-001', 'HAZ-002'].map((id) => nodeOf(store.model(), id)), [null, null], 'and both are gone');
  equal(nodeOf(store.model(), 'HAZ-001').parent, 'F-1', 'while a hazard filed under the element, not part of it, moves up as a single deletion moves it');
  store.undo();
  equal(nodeOf(store.model(), 'ELM-001') !== null && nodeOf(store.model(), 'HAZ-002') !== null, true, 'one undo returns both');
}

// --- V-TST-200 Picking pins the selection to its subject (F-MOD-002, N-ACC-004) ---

{
  const store = createStore({ storage: fakeStorage() });
  const flows = createFlows({ store, overlay: {}, dialogs: noDialogs, editor: stubEditor(), fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'ELM'));
  store.commit((model) => addEntity(model, 'HAZ'));
  store.commit((model) => addEntity(model, 'HAZ'));
  store.select('ELM-001');
  store.beginPicking('ELM-001');
  equal(await flows.selectNode('HAZ-001'), false, 'while picking, selecting another row is refused');
  equal(await flows.selectRows(['HAZ-001', 'HAZ-002'], 'HAZ-002'), false, 'a range too');
  equal(await flows.toggleRow('HAZ-001'), false, 'and a toggle');
  equal(await flows.selectNode(null), false, 'and the project row');
  deepEqual([store.selection(), store.selected()], ['ELM-001', ['ELM-001']], 'the selection stays on the subject throughout');
  equal(await flows.selectNode('ELM-001'), true, 'while the subject itself is still selectable');
  store.endPicking();
  equal(await flows.selectNode('HAZ-001'), true, 'and once the picking ends the tree is free again');
}

// --- V-TST-202 A picker asked for over a draft goes through the question (F-MOD-002, F-MOD-004) ---

{
  const store = createStore({ storage: fakeStorage() });
  const asked = [];
  let answer = false;
  let ended = 0;
  const editor = { endEdit() { ended += 1; }, beginEdit() {}, hasUnconfirmedEdit: () => true, editing: () => true };
  const dialogs = { confirm: async (question) => { asked.push(question.title); return answer; }, toast() {} };
  const flows = createFlows({ store, overlay: {}, dialogs, editor, fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'ELM'));
  store.commit((model) => addEntity(model, 'HAZ'));
  store.select('ELM-001');
  await flows.relateSelection();
  deepEqual([asked, store.picker()], [['Discard the changes?'], null], 'Add relationship over a dirty draft asks, and declining opens no picker');
  answer = true;
  await flows.relateSelection();
  equal(store.picker()?.subject, 'ELM-001', 'accepting ends the edit and opens the picker');
  equal(ended, 1, 'the edit ended once');
  await flows.relateSelection();
  equal(store.picker()?.subject, 'ELM-001', 'asked again while picking it does nothing, since the action stands down and the pane ends the picking');
}

// --- V-TST-203 The tree under a mode does only what the mode asks (F-MOD-004, F-MOD-010, N-ACC-004) ---

{
  const store = createStore({ storage: fakeStorage() });
  const asked = [];
  const editor = { endEdit() {}, beginEdit() {}, hasUnconfirmedEdit: () => true, editing: () => true };
  const dialogs = { confirm: async (question) => { asked.push(question.title); return true; }, toast() {} };
  const flows = createFlows({ store, overlay: {}, dialogs, editor, fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'ELM'));
  store.commit((model) => addEntity(model, 'HAZ'));
  store.select('ELM-001');
  store.setEditing(true);
  equal(await flows.selectNode('HAZ-001'), false, 'under an edit a click on another row is refused');
  equal(await flows.selectRows(['ELM-001', 'HAZ-001'], 'HAZ-001'), false, 'a range too');
  deepEqual([asked, store.selection()], [[], 'ELM-001'], 'with no question asked and the selection where it was, the edit left by Save, Cancel or Escape alone');
  store.setEditing(false);
  store.setLibraryOpen(true);
  equal(await flows.selectNode('HAZ-001'), true, 'under the library a click selects, since the selection is the import target');
  equal(store.selection(), 'HAZ-001', 'and the target moved');
  store.setLibraryOpen(false);
  store.openView('risk');
  equal(await flows.selectNode('ELM-001'), false, 'under a view the tree is hidden and a selection from elsewhere is refused');
  store.closeView();
}

// --- V-TST-206 Undo and redo stand down under a mode (F-MOD-004, F-SES-007) ---

{
  const store = createStore({ storage: fakeStorage() });
  const asked = [];
  const dialogs = { confirm: async (question) => { asked.push(question.title); return true; }, toast() {} };
  const flows = createFlows({ store, overlay: {}, dialogs, editor: stubEditor(), fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'ELM'));
  store.commit((model) => addEntity(model, 'HAZ'));
  const size = () => store.model().nodes.size;
  store.setLibraryOpen(true);
  await flows.undo();
  equal(size(), 2, 'under the library undo changes nothing, as the greyed menu says');
  store.setLibraryOpen(false);
  store.openView('risk');
  await flows.undo();
  equal(size(), 2, 'nor under a view');
  store.closeView();
  store.select('ELM-001');
  store.beginPicking('ELM-001');
  await flows.undo();
  equal(size(), 2, 'nor under a picking');
  store.endPicking();
  store.setEditing(true);
  await flows.undo();
  equal(size(), 2, 'nor under an edit, which Escape and Cancel leave');
  store.setEditing(false);
  await flows.undo();
  equal(size(), 1, 'with no mode on, undo undoes');
  store.setLibraryOpen(true);
  await flows.redo();
  equal(size(), 1, 'and redo stands down the same way');
  store.setLibraryOpen(false);
  await flows.redo();
  equal(size(), 2, 'until the mode is left');
  deepEqual(asked, [], 'no question was asked along the way');
}

// --- V-TST-211 An action reveals the selection it acts on (F-WSP-001, F-MOD-005, N-ACC-004) ---

{
  const store = createStore({ storage: fakeStorage() });
  const seen = [];
  const dialogs = { confirm: async () => { seen.push(store.isExpanded('F-1') && store.projectExpanded()); return false; }, toast() {} };
  const flows = createFlows({ store, overlay: {}, dialogs, editor: stubEditor(), fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addFolder(model, 'Zone'));
  store.commit((model) => addEntity(model, 'ELM', { parent: 'F-1' }));
  store.commit((model) => addEntity(model, 'ELM', { parent: 'F-1' }));
  store.select('ELM-002');
  store.setExpanded('F-1', false);
  store.setProjectExpanded(false);
  equal(store.isExpanded('F-1'), false, 'the selected row stands under a closed folder');
  await flows.deleteSelection();
  deepEqual(seen, [true], 'Delete opens the folder and the project row before it asks');
  equal(store.model().nodes.size, 3, 'and the answer no deletes nothing');
  store.setExpanded('F-1', false);
  flows.cutSelection();
  equal(store.isExpanded('F-1'), true, 'Cut opens it');
  store.setCut([]);
  store.setExpanded('F-1', false);
  flows.moveUp();
  equal(store.isExpanded('F-1') && store.selection() === 'ELM-002' && childrenOf(store.model(), 'F-1')[0].id === 'ELM-002', true, 'Move up opens it and moves the row');
  store.setExpanded('F-1', false);
  flows.selectBelow('F-1');
  equal(store.isExpanded('F-1'), true, 'and Select subtree opens the row it starts from');
}

// --- V-TST-210 A paste refused partway leaves every row where it was (F-WSP-010, F-MOD-004) ---

{
  const store = createStore({ storage: fakeStorage() });
  const toasts = [];
  const dialogs = { confirm: async () => true, toast: (title, message) => { toasts.push([title, message]); } };
  const flows = createFlows({ store, overlay: {}, dialogs, editor: stubEditor(), fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addFolder(model, 'A'));
  store.commit((model) => addFolder(model, 'B'));
  store.commit((model) => addFolder(model, 'C', { parent: 'F-2' }));
  const sequence = store.sequence();
  store.setCut(['F-1', 'F-2']);
  store.select('F-3');
  flows.pasteHeld();
  equal(nodeOf(store.model(), 'F-1').parent, null, 'A, filed first into C, stands at the root again once B could not follow');
  equal(nodeOf(store.model(), 'F-2').parent, null, 'B is where it was');
  equal(store.sequence(), sequence, 'the history did not move');
  deepEqual(store.cut(), ['F-1', 'F-2'], 'the cut is still held');
  equal(toasts.length, 1, 'and the user was told why');
  ok(toasts[0][1].includes('into itself'), toasts[0][1]);
}

// --- V-TST-048 A file holding hidden or unknown content is cleared and stated on opening (F-PER-010, N-SEC-005) ---

{
  const held = createModel();
  held.attributes.estimationMethod = 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)';
  held.attributes.budget = '12';
  addEntity(held, 'SCN', { attributes: { title: 'Fall', initialSeverity: 'Serious', initialS: 'S2' } });
  addEntity(held, 'SAF', { attributes: { title: 'Stop', standard: 'EN ISO 13849-1:2023', plr: 'PL c', sil: 'SIL 2', colour: 'red' } });
  addEntity(held, 'HAZ', { attributes: { title: 'Crush', eliminated: 'Maybe' } });
  const text = serialise(held);
  const fileInput = { files: [{ text: async () => text }], value: '', onchange: null, oncancel: null, click() { this.onchange?.(); } };
  globalThis.document = fakeDocument();
  const run = async (answer) => {
    const store = createStore({ storage: fakeStorage() });
    const asked = [];
    const opened = [];
    const dialogs = {
      confirm: async (question) => { asked.push(question); return answer; },
      open: async (spec) => { opened.push(spec); return null; },
      toast: () => {},
    };
    const flows = createFlows({ store, overlay: {}, dialogs, editor: stubEditor(), fileInput, saveFile: () => {} });
    await flows.openProjectFlow();
    return { store, asked, opened };
  };
  const declined = await run(false);
  equal(declined.asked[0].title, 'Clear values that no longer apply?', 'a file holding values under choices not in force raises the clearing question before it opens');
  deepEqual([...declined.asked[0].body.querySelectorAll('li')].map((li) => li.textContent), ['1 accident scenario filled in under Risk graph (ISO/TR 14121-2:2012, 6.3.2)', '1 safety function filled in under EN IEC 62061:2021'], 'listing what is held, by type and the value it stood under');
  equal(declined.asked[0].confirmLabel, 'Clear and open', 'the primary action names both');
  equal(declined.store.hasProject(), false, 'and declining opens nothing');
  equal(declined.opened.length, 0, 'and states nothing');
  const accepted = await run(true);
  equal(accepted.store.hasProject(), true, 'confirming opens the file');
  deepEqual(Object.keys(nodeOf(accepted.store.model(), 'SCN-001').attributes), ['title', 'initialSeverity'], 'with the hidden rating cleared and the shown one kept');
  deepEqual(Object.keys(nodeOf(accepted.store.model(), 'SAF-001').attributes), ['title', 'standard', 'plr', 'colour'], 'the hidden level cleared, the unknown key kept');
  equal(accepted.opened[0].title, 'The file holds content this version does not show', 'then the unknown content is stated');
  deepEqual([...accepted.opened[0].body.querySelectorAll('li')].map((li) => li.textContent), ['Project  budget', 'SAF-001  Stop  colour', 'HAZ-001  Crush  eliminated'], 'by where it sits, the project first, a choice value outside its options named by its key');
  equal(nodeOf(accepted.store.model(), 'HAZ-001').attributes.eliminated, 'Maybe', 'and the value is kept as written');
  const clean = createModel();
  addEntity(clean, 'ELM', { attributes: { title: 'Drive' } });
  fileInput.files = [{ text: async () => serialise(clean) }];
  const quiet = await run(false);
  equal(quiet.asked.length + quiet.opened.length, 0, 'a file holding neither asks and states nothing');
  delete globalThis.document;
}

// --- V-TST-049 A file the browser cannot read is told, not opened (N-SEC-009) ---

{
  const fileInput = { files: [{ text: async () => { throw new Error('NotReadableError'); } }], value: '', onchange: null, oncancel: null, click() { this.onchange?.(); } };
  const store = createStore({ storage: fakeStorage() });
  const toasts = [];
  const dialogs = { confirm: async () => true, open: async () => null, toast: (title, message) => toasts.push([title, message]) };
  const flows = createFlows({ store, overlay: {}, dialogs, editor: stubEditor(), fileInput, saveFile: () => {} });
  let threw = false;
  try {
    await flows.openProjectFlow();
  } catch {
    threw = true;
  }
  equal(threw, false, 'a file that cannot be read throws nothing');
  deepEqual(toasts, [['Could not open', 'The browser could not read the file.']], 'and the reason is told in passing');
  equal(store.hasProject(), false, 'with nothing opened');
}

// --- V-TST-050 Save asks every time, and cancel costs nothing (F-PER-001) ----

{
  const store = createStore({ storage: fakeStorage() });
  const saved = [];
  const toasts = [];
  const prompts = [];
  const dialogs = {
    prompt: async (spec) => {
      prompts.push(spec);
      return 'Mixer line';
    },
    toast: (title, message) => toasts.push([title, message]),
  };
  const flows = createFlows({
    store,
    overlay: {},
    dialogs,
    editor: stubEditor(),
    fileInput: null,
    saveFile: (filename, text, type) => saved.push({ filename, text, type }),
  });
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'ELM'));
  equal(store.dirty(), true, 'a change stands unsaved');

  await flows.saveProject();
  equal(prompts[0].label, 'File name', 'the question asks for the file name');
  equal(prompts[0].value, 'untitled', 'prefilled from the name as it stands');
  ok(prompts[0].preview('Mixer line').includes('mixer-line.json'), 'and previews the filename live');
  equal(store.model().name, '', 'confirming renames nothing');
  deepEqual(saved.map((held) => held.filename), ['mixer-line.json'], 'the download fires, named as typed');
  equal(saved[0].type, 'application/json', 'as JSON');
  equal(store.dirty(), false, 'the saved pointer moves');
  deepEqual(toasts.pop(), ['Project saved', 'The file is saved to your downloads as mixer-line.json.'], 'and the toast confirms');

  dialogs.prompt = async () => null;
  store.commit((model) => addEntity(model, 'HAZ'));
  await flows.saveProject();
  equal(saved.length, 1, 'cancel downloads nothing');
  equal(store.dirty(), true, 'and moves no pointer');

  store.commit((model) => renameProject(model, 'Mixer line'));
  dialogs.prompt = async (spec) => { prompts.push(spec); return spec.value; };
  await flows.saveProject();
  equal(prompts.at(-1).value, 'mixer-line', 'a named project prefills its name as a file name');
  equal(saved.at(-1).filename, 'mixer-line.json', 'and saves under it unchanged');
}

// --- V-TST-181 Save project waits for an open edit (F-MOD-004, F-PER-001) -----

{
  const store = createStore({ storage: fakeStorage() });
  const saved = [];
  let prompts = 0;
  const editor = { beginEdit() {}, endEdit() {}, editing: () => true, hasUnconfirmedEdit: () => true, save: async () => true };
  const dialogs = { confirm: async () => true, prompt: async (spec) => { prompts += 1; return spec.value; }, toast() {} };
  const flows = createFlows({ store, overlay: {}, dialogs, editor, fileInput: null, saveFile: (filename, text) => saved.push(text) });
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'ELM', { attributes: { title: 'Drive' } }));
  store.setEditing(true);
  await flows.saveProject();
  equal(prompts + saved.length, 0, 'under an edit Save project asks nothing and saves nothing, the action standing down until the edit is saved or cancelled');
  store.setEditing(false);
  await flows.saveProject();
  equal(prompts, 1, 'once the edit is closed the file name is asked');
  ok(saved.length === 1 && saved[0].includes('"Drive"'), 'and the file holds the project as saved');
}

// --- V-TST-051 A changed record marked reviewed (F-MOD-011) ------------------

{
  const store = createStore({ storage: fakeStorage() });
  const toasts = [];
  const flows = createFlows({ store, overlay: {}, dialogs: { toast: (...held) => toasts.push(held) }, editor: stubEditor(), fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'HAZ'));
  store.commit((model) => addEntity(model, 'PRM'));
  store.commit((model) => addEntity(model, 'PRM'));
  store.commit((model) => relate(model, 'prm-eliminates-haz', 'PRM-001', 'HAZ-001'));
  store.commit((model) => updateEntity(model, 'HAZ-001', { eliminated: 'Yes', measures: 'PRM-001' }));
  store.commit((model) => relate(model, 'prm-eliminates-haz', 'PRM-002', 'HAZ-001'));
  const definition = { key: 'measures', relationship: 'prm-eliminates-haz' };
  ok(flows.markReviewed('HAZ-001', definition, 'PRM-002'), 'an event on a record is marked reviewed');
  equal(nodeOf(store.model(), 'HAZ-001').attributes.measures, 'PRM-001; PRM-002', 'which writes the measure added since into the record');
  await flows.undo();
  equal(nodeOf(store.model(), 'HAZ-001').attributes.measures, 'PRM-001', 'and undo brings the old record back');
  equal(toasts.length, 0, 'with nothing to toast');
}

// --- V-TST-052 Every deletion asks first (F-MOD-005, F-MOD-007, F-WSP-007) ---

{
  const store = createStore({ storage: fakeStorage() });
  const asked = [];
  let answer = false;
  const dialogs = {
    confirm: async (question) => {
      asked.push([question.title, question.message, question.confirmLabel]);
      return answer;
    },
    toast() {},
  };
  const flows = createFlows({ store, overlay: {}, dialogs, editor: stubEditor(), fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addFolder(model, 'Zone'));
  store.commit((model) => addEntity(model, 'HAZ', { parent: 'F-1' }));
  store.commit((model) => addEntity(model, 'ELM'));
  store.commit((model) => relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-001'));

  store.select('HAZ-001');
  await flows.deleteSelection();
  deepEqual(asked.pop(), ['Delete HAZ-001?', 'Its 1 relationship is removed with it.', 'Delete'], 'a single entity is asked about by its identifier and what is removed with it');
  ok(nodeOf(store.model(), 'HAZ-001') !== null, 'declining keeps it');
  answer = true;
  await flows.deleteSelection();
  equal(nodeOf(store.model(), 'HAZ-001'), null, 'accepting deletes it');

  store.select('F-1');
  answer = false;
  await flows.deleteSelection();
  deepEqual(asked.pop(), ['Delete the folder Zone?', 'The folder holds no entities.', 'Delete'], 'a folder is asked about by its name and what it holds');
  ok(nodeOf(store.model(), 'F-1') !== null, 'declining keeps the folder');
  answer = true;
  await flows.deleteSelection();
  equal(nodeOf(store.model(), 'F-1'), null, 'accepting deletes the folder');
}

{
  const store = createStore({ storage: fakeStorage() });
  const flows = flowsOver(store);
  store.replaceProject(createModel());
  await flows.createEntity('ELM');
  await flows.deleteSelection();
  equal(nodeOf(store.model(), 'ELM-001'), null, 'a pristine creation collapses without a question');
}

// --- Removing a relationship asks first (no requirement) ----------------------------

{
  const store = createStore({ storage: fakeStorage() });
  const asked = [];
  let answer = false;
  const dialogs = {
    confirm: async (question) => {
      asked.push([question.title, question.message, question.confirmLabel, question.danger]);
      return answer;
    },
    toast() {},
  };
  const flows = createFlows({ store, overlay: {}, dialogs, editor: stubEditor(), fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'HAZ'));
  store.commit((model) => addEntity(model, 'SCN'));
  store.commit((model) => relate(model, 'haz-contributes-to-scn', 'HAZ-001', 'SCN-001'));
  const relationship = { type: 'haz-contributes-to-scn', source: 'HAZ-001', target: 'SCN-001' };

  await flows.removeRelationship(relationship);
  deepEqual(asked.pop(), ['Remove the relationship?', 'HAZ-001 contributes to SCN-001. Both entities are kept.', 'Remove', true], 'the question states the fact as it reads');
  equal(store.model().relationships.size, 1, 'declining keeps it');
  answer = true;
  await flows.removeRelationship(relationship);
  equal(store.model().relationships.size, 0, 'accepting removes it');
  ok(nodeOf(store.model(), 'HAZ-001') !== null && nodeOf(store.model(), 'SCN-001') !== null, 'and both entities stay');
}

// --- V-TST-053 Cancel asks like Escape when the draft is dirty (F-MOD-004) ---

{
  const store = createStore({ storage: fakeStorage() });
  let ended = 0;
  const asked = [];
  const editor = { endEdit() { ended += 1; }, beginEdit() {}, hasUnconfirmedEdit: () => true, editing: () => true };
  const dialogs = {
    confirm(question) {
      asked.push(question.title);
      return Promise.resolve(false);
    },
    toast() {},
  };
  const flows = createFlows({ store, overlay: {}, dialogs, editor, fileInput: null });
  store.replaceProject(createModel());
  await flows.cancelEdit();
  deepEqual(asked, ['Discard the changes?'], 'a dirty draft gets the standard discard question on Cancel');
  equal(ended, 0, 'declining keeps editing');
  dialogs.confirm = () => Promise.resolve(true);
  await flows.cancelEdit();
  equal(ended, 1, 'accepting discards the draft');
}

// --- V-TST-054 A view opens over the workspace and keeps the way back (F-VIE-001) ---

{
  const store = createStore({ storage: fakeStorage() });
  let ended = 0;
  const asked = [];
  const editor = { endEdit() { ended += 1; }, beginEdit() {}, hasUnconfirmedEdit: () => false, editing: () => false };
  const dialogs = {
    confirm(question) {
      asked.push(question.title);
      return Promise.resolve(false);
    },
    toast() {},
  };
  const flows = createFlows({ store, overlay: {}, dialogs, editor, fileInput: null });
  await flows.openView('risk');
  equal(store.view(), null, 'no project, no view');
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'SCN'));
  store.commit((model) => addEntity(model, 'SCN'));
  await flows.openView('no-such-view');
  equal(store.view(), null, 'an unknown view does not open');
  await flows.openView('risk');
  deepEqual(store.view(), { id: 'risk', section: 0 }, 'the risk assessment opens');
  equal(ended, 1, 'over a closed edit session');
  store.setViewSection(1);

  flows.openFromView('SCN-002');
  equal(store.view(), null, 'choosing an entity in the view closes it');
  equal(store.selection(), 'SCN-002', 'and selects the entity');
  deepEqual(store.viewReturn(), { id: 'risk', name: 'Risk assessment report', section: 1, rowId: 'SCN-002' }, 'keeping the way back to the view, its section and the row');

  editor.hasUnconfirmedEdit = () => true;
  await flows.returnToView();
  deepEqual(asked, ['Discard the changes?'], 'going back over a dirty draft asks first');
  equal(store.view(), null, 'declining stays');
  editor.hasUnconfirmedEdit = () => false;
  await flows.returnToView();
  deepEqual(store.view(), { id: 'risk', section: 1 }, 'going back reopens the view at the same section');
  equal(store.viewReturn()?.rowId, 'SCN-002', 'with the row still known, for the pane to show');

  flows.closeView();
  equal(store.view(), null, 'closed');
  flows.openFromView('SCN-001');
  equal(store.selection(), 'SCN-002', 'choosing from no open view does nothing');
}

// --- V-TST-055 Saving the project sweeps what entities held under the old choice (N-SEC-005) ---

{
  const store = createStore({ storage: fakeStorage() });
  const asked = [];
  let answer = false;
  const dialogs = {
    confirm: async (question) => {
      asked.push([question.title, question.message]);
      return answer;
    },
    toast() {},
  };
  const flows = createFlows({ store, overlay: {}, dialogs, editor: stubEditor(), fileInput: null });
  store.replaceProject(createModel());
  store.commit((model) => addEntity(model, 'SCN', { attributes: { initialSeverity: 'Serious', initialProbability: 'Likely' } }));
  store.commit((model) => addEntity(model, 'SCN', { attributes: { title: 'Unrated' } }));
  store.commit((model) => addEntity(model, 'SAF', { attributes: { standard: 'EN ISO 13849-1:2023', plr: 'PL c' } }));

  equal(await flows.saveProjectEdit({ name: 'Mixer', version: '1', estimationMethod: 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)' }), true, 'choosing the method a rated scenario already fits saves without a question');
  deepEqual(asked, [], 'nothing asked');
  deepEqual([store.model().name, store.model().attributes.version, store.model().attributes.estimationMethod], ['Mixer', '1', 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)'], 'the name and the attributes are set');
  ok('initialSeverity' in nodeOf(store.model(), 'SCN-001').attributes, 'the matrix rating stays under the matrix');

  equal(await flows.saveProjectEdit({ name: 'Mixer', estimationMethod: '' }), false, 'clearing the method over a rated scenario asks, and declining saves nothing');
  deepEqual(asked, [['Clear values that no longer apply?', 'Saving clears what 1 accident scenario holds under Risk matrix (ISO/TR 14121-2:2012, 6.2.2).']], 'the question counts what goes and names the old choice');
  equal(store.model().attributes.estimationMethod, 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)', 'the choice is unchanged');
  answer = true;
  equal(await flows.saveProjectEdit({ name: 'Mixer', estimationMethod: '' }), true, 'accepting saves');
  equal(asked.at(-1)[1], 'Saving clears what 1 accident scenario holds under Risk matrix (ISO/TR 14121-2:2012, 6.2.2).', 'the one choice changed, told');
  deepEqual(Object.keys(nodeOf(store.model(), 'SCN-001').attributes), [], 'the matrix rating is gone');
  deepEqual(Object.keys(nodeOf(store.model(), 'SAF-001').attributes), ['standard', 'plr'], "a function's level follows its own standard, not the project's, so the project's save leaves it");
  ok(!('estimationMethod' in store.model().attributes) || store.model().attributes.estimationMethod === '', 'under no choice, the ratings now typed');
  store.undo();
  ok('initialSeverity' in nodeOf(store.model(), 'SCN-001').attributes && store.model().attributes.estimationMethod === 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)', 'one undo brings the choice and the ratings back together');
}

// --- V-TST-056 A save that removes what a choice no longer shows asks first (N-SEC-005) ---

{
  const store = createStore({ storage: fakeStorage() });
  const asked = [];
  const dialogs = {
    confirm: async (question) => {
      asked.push(question);
      return false;
    },
    toast() {},
  };
  const flows = createFlows({ store, overlay: {}, dialogs, editor: stubEditor(), fileInput: null });
  equal(await flows.confirmRemoval([{ name: 'Initial risk estimation', value: 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)' }, { name: 'Residual risk estimation', value: 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)' }]), false, 'the answer is the dialog\'s');
  deepEqual(
    [asked[0].title, asked[0].message, asked[0].confirmLabel, asked[0].cancelLabel, asked[0].danger],
    ['Clear values that no longer apply?', 'Saving clears Initial risk estimation and Residual risk estimation under Risk matrix (ISO/TR 14121-2:2012, 6.2.2).', 'Save', 'Keep editing', true],
    'the question names the groups by the value they stood under, Save being the destructive answer'
  );
}

// --- V-TST-057 An import clears what the copies hold under choices not in force, after a question (F-MOD-010, N-SEC-005) ---

{
  const library = createModel();
  addEntity(library, 'SCN', { attributes: { title: 'Fall', initialSeverity: 'Serious', initialS: 'S2' } });
  addEntity(library, 'SAF', { attributes: { title: 'Stop', standard: 'EN ISO 13849-1:2023', plr: 'PL c', sil: 'SIL 2' } });
  addEntity(library, 'ELM', { attributes: { title: 'Drive' } });
  globalThis.document = fakeDocument();
  const run = async (picks, answer) => {
    const held = createModel();
    held.attributes.estimationMethod = 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)';
    const store = createStore({ storage: fakeStorage() });
    store.replaceProject(held);
    const asked = [];
    const dialogs = {
      confirm: async (question) => { asked.push(question); return answer; },
      toast: () => {},
    };
    const flows = createFlows({ store, overlay: {}, dialogs, editor: stubEditor(), fileInput: null });
    await flows.importPicks({ library, picks: new Set(picks) });
    return { store, asked };
  };
  const declined = await run(['SCN-001', 'SAF-001'], false);
  equal(declined.asked[0].title, 'Clear values that no longer apply?', 'picks holding values under choices not in force raise the clearing question before the copy');
  deepEqual([...declined.asked[0].body.querySelectorAll('li')].map((li) => li.textContent), ['1 accident scenario filled in under Risk graph (ISO/TR 14121-2:2012, 6.3.2)', '1 safety function filled in under EN IEC 62061:2021'], 'listing what is held, by type and the value it stood under');
  deepEqual([declined.asked[0].confirmLabel, declined.asked[0].danger], ['Clear and import', true], 'the primary action names both, in the danger colour');
  equal(declined.store.model().nodes.size, 0, 'and declining copies nothing');
  const accepted = await run(['SCN-001', 'SAF-001'], true);
  equal(accepted.store.model().nodes.size, 2, 'confirming copies the picks');
  deepEqual(Object.keys(nodeOf(accepted.store.model(), 'SCN-001').attributes), ['title', 'initialSeverity'], 'with the hidden rating cleared and the shown one kept');
  deepEqual(Object.keys(nodeOf(accepted.store.model(), 'SAF-001').attributes), ['title', 'standard', 'plr'], 'and the hidden level cleared');
  accepted.store.undo();
  equal(accepted.store.model().nodes.size, 0, 'as one change the history undoes');
  const quiet = await run(['ELM-001'], false);
  equal(quiet.asked.length, 0, 'picks holding nothing hidden ask nothing');
  equal(quiet.store.model().nodes.size, 1, 'and copy at once');
  delete globalThis.document;
}

// --- V-TST-058 A creation past the filing depth says why (F-WSP-004, F-PER-006) ---

{
  const held = createModel();
  let parent = null;
  for (let level = 1; level <= 1000; level += 1) parent = addFolder(held, `Level ${level}`, { parent }).folder.id;
  const store = createStore({ storage: fakeStorage() });
  store.replaceProject(held);
  store.select(parent);
  const toasts = [];
  const flows = createFlows({ store, overlay: {}, dialogs: { ...noDialogs, prompt: async () => 'Below', toast: (title, message) => toasts.push([title, message]) }, editor: stubEditor(), fileInput: null });
  await flows.createFolder();
  await flows.createEntity('ELM');
  deepEqual(toasts, [['Could not create', 'Filing goes no deeper than 1,000 levels.'], ['Could not create', 'Filing goes no deeper than 1,000 levels.']], 'a folder and an entity under the deepest level are refused, saying why');
  equal(store.model().nodes.size, 1000, 'and nothing is created');
}

// --- V-TST-059 An import into a project the checks refuse says why it did nothing (F-MOD-010, N-SEC-009) ---

{
  const library = createModel();
  addEntity(library, 'ELM', { attributes: { title: 'Drive' } });
  const held = createModel();
  addEntity(held, 'ELM', { attributes: { title: 'Held' } });
  held.counters.ELM = 1;
  const store = createStore({ storage: fakeStorage() });
  store.replaceProject(held);
  const toasts = [];
  const flows = createFlows({ store, overlay: {}, dialogs: { ...noDialogs, toast: (title, message) => toasts.push([title, message]) }, editor: stubEditor(), fileInput: null });
  await flows.importPicks({ library, picks: new Set(['ELM-001']) });
  deepEqual(toasts, [['Could not import', 'The open project does not pass the checks a file must pass, so nothing was imported.']], 'the import says why');
  equal(store.model().nodes.size, 1, 'and copies nothing');
}

// --- V-TST-060 Clear browser data asks, then forgets (F-SES-003) -------------

{
  const retention = memoryRetention();
  const store = createStore({ storage: fakeStorage(), session: fakeStorage(), retention });
  const asked = [];
  let answer = false;
  const flows = createFlows({
    store,
    overlay: {},
    dialogs: {
      ...noDialogs,
      confirm: async (question) => {
        asked.push(question);
        return answer;
      },
    },
    editor: stubEditor(),
    fileInput: null,
  });
  store.replaceProject(createModel());
  await flows.clearBrowserData();
  equal(asked.length, 1, 'the removal asks first');
  deepEqual([asked[0].title, asked[0].confirmLabel, asked[0].danger], ['Clear stored data', 'Clear', true], 'in the danger colour, with Remove as the answer');
  ok(asked[0].message.startsWith('This clears everything openconformity keeps in this browser') && asked[0].message.endsWith('Files you saved are not affected.') && !asked[0].message.includes('not saved'), 'saying what goes, and that a saved file stays, with nothing unsaved to warn of');
  await store.whenPersisted();
  ok(store.hasProject() && retention.records.has('project'), 'Cancel changes nothing');
  answer = true;
  await flows.clearBrowserData();
  await store.whenPersisted();
  ok(!store.hasProject() && retention.records.size === 0, 'Clear forgets the project and shows the landing');
}

// --- V-TST-061 The set-aside copy saves to a file and can be discarded (F-SES-004) ---

{
  const retention = memoryRetention({ initial: { project: { project: { name: 'Old line', format: 'x' }, session: { dirty: true } } } });
  const store = createStore({ storage: fakeStorage(), retention });
  await store.restore();
  equal(store.hasAside(), true, 'a failed restore leaves a copy to act on');
  const saved = [];
  const toasts = [];
  const prompts = [];
  const dialogs = {
    prompt: async (spec) => {
      prompts.push(spec);
      return '';
    },
    confirm: async () => true,
    toast: (title, message) => toasts.push([title, message]),
  };
  const flows = createFlows({
    store,
    overlay: {},
    dialogs,
    editor: stubEditor(),
    fileInput: null,
    saveFile: (filename, text, type) => saved.push({ filename, text, type }),
  });

  await flows.saveAsideCopy();
  equal(prompts[0].title, 'Save the copy', 'the copy is saved through the naming question');
  equal(prompts[0].label, 'File name', 'asking for the file name');
  equal(prompts[0].value, 'old-line', 'prefilled from the name the copy carries');
  ok(prompts[0].preview('').includes('old-line.json') === false && prompts[0].preview('').includes('set-aside-copy.json'), 'an empty name previews the fallback');
  equal(saved.length, 1, 'confirming downloads once');
  equal(saved[0].filename, 'set-aside-copy.json', 'under the fallback name when the field is emptied');
  deepEqual(JSON.parse(saved[0].text), { name: 'Old line', format: 'x' }, 'with the project the copy carried, as text');
  equal(saved[0].type, 'application/json', 'as JSON');
  equal(store.hasAside(), true, 'and the copy stays in the browser');
  equal(toasts[0][0], 'Copy saved', 'the toast says so');

  await flows.discardAside();
  equal(store.hasAside(), false, 'discarding, once confirmed, lets the copy go');
  equal(retention.records.has('aside'), false, 'and removes it from the retention');
}

{
  const retention = memoryRetention({ initial: { project: 'plain text that is not a blob' } });
  const store = createStore({ storage: fakeStorage(), retention });
  await store.restore();
  const saved = [];
  const prompts = [];
  const flows = createFlows({
    store,
    overlay: {},
    dialogs: { prompt: async (spec) => { prompts.push(spec); return 'Kept'; }, toast: () => {}, confirm: async () => false },
    editor: stubEditor(),
    fileInput: null,
    saveFile: (filename, text, type) => saved.push({ filename, text, type }),
  });
  await flows.saveAsideCopy();
  equal(prompts[0].value, 'set-aside-copy', 'a copy with no readable name prefills the fallback');
  equal(saved[0].text, 'plain text that is not a blob', 'and saves as the text it is');
  equal(saved[0].filename, 'kept.json', 'under the name typed');
  await flows.discardAside();
  equal(store.hasAside(), true, 'declining the question keeps the copy');
}

{
  const store = createStore({ storage: fakeStorage(), retention: memoryRetention() });
  await store.restore();
  const toasts = [];
  const saved = [];
  const flows = createFlows({
    store,
    overlay: {},
    dialogs: { prompt: async () => 'x', toast: (title) => toasts.push(title), confirm: async () => true },
    editor: stubEditor(),
    fileInput: null,
    saveFile: (filename, text, type) => saved.push(filename),
  });
  await flows.saveAsideCopy();
  equal(saved.length, 0, 'with nothing set aside, nothing downloads');
  equal(toasts[0], 'No copy found', 'and the toast says so');
}

summary('test-flows');
