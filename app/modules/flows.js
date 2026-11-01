/**
 * The flows: create, select, relate, file, arrange, delete, undo, redo,
 * and the project's own new, open, save, and rename. Each one asks its
 * questions as straight-line awaited code, the draft guard is one
 * awaited if, and then makes one commit through the store. Nothing here
 * writes to the model directly.
 *
 * A creation stays pristine until its first save: the flows remember it,
 * and any end of that edit session other than Save removes the entity
 * again, collapsing the creation out of history when nothing has
 * committed since, deleting it as one step otherwise. Once saved, Cancel
 * means discard-edits-keep-entity.
 */

import {
  createModel,
  addEntity,
  addFolder,
  removeEntity,
  removeFolder,
  renameFolder,
  renameProject,
  setProjectAttribute,
  updateEntity,
  removeAttributes,
  relate,
  unrelate,
  file,
  placeBeside,
  childrenOf,
  nodeOf,
  relationshipsOf,
  copyNode,
  filedBeneath,
} from './model.js';
import { ENTITY_TYPES, PILLARS, RELATIONSHIP_TYPES } from './metamodel.js';
import { groupsOf, groupShown, attributesFor } from './attributes.js';
import { relationshipOptions, relatedTypeOffer, deletionQuestion, designated } from './queries.js';
import { pickedRows } from './relate.js';
import { reviewedRecord, digestKeyOf, fillDigests } from './records.js';
import { removalText } from './fields.js';
import { VIEWS } from './view-registry.js';
import { plural } from './text.js';
import { projectSweep, hiddenContent, unknownContent } from './project.js';
import { serialise, openProject, loadProject, toFileObject, filenameFor } from './files.js';
import { fileAsCatalogue } from './library.js';
import { projectLabel } from './queries.js';
import { EXAMPLE_PROJECT } from './example.js';
import { importInto } from './library.js';
import { TYPE_ICONS } from './icons.js';
import { openMenu } from './menu.js';
import { el, download } from './dom.js';
import { showAbout as aboutDialog } from './about.js';
import { showShortcuts as shortcutsDialog } from './shortcuts.js';

/**
 * @param {Object} context
 * @param {ReturnType<import('./store.js').createStore>} context.store
 * @param {ReturnType<import('./overlay.js').createOverlay>} context.overlay
 * @param {ReturnType<import('./dialog.js').createDialogs>} context.dialogs
 * @param {ReturnType<import('./editor.js').createEditor>} context.editor
 * @param {HTMLInputElement} context.fileInput
 * @param {typeof download} [context.saveFile]  the download, injectable where no page exists
 */
export function createFlows({ store, overlay, dialogs, editor, fileInput, saveFile = download }) {
  /**
   * The creation whose first save has not happened: cancelling the edit
   * session removes it again.
   * @type {{ id: string, sequence: number }|null}
   */
  let freshCreation = null;

  /**
   * The draft guard: true when it is safe to go on. Discarding a pristine
   * creation says it removes the entity.
   * @returns {Promise<boolean>}
   */
  async function confirmDiscard() {
    if (!editor.hasUnconfirmedEdit()) return true;
    const fresh = freshCreation !== null && store.selection() === freshCreation.id;
    return dialogs.confirm({
      title: 'Discard the changes?',
      message: fresh
        ? 'The new entity was never saved and is removed with the changes.'
        : 'The changes to the attributes are lost.',
      confirmLabel: 'Discard',
      cancelLabel: 'Keep editing',
      danger: true,
    });
  }

  /**
   * End the open edit session without saving. A pristine creation goes
   * with it: collapsed out of history when its commit is still the
   * newest, removed as one step otherwise.
   */
  function endEditSession() {
    const fresh = freshCreation;
    freshCreation = null;
    editor.endEdit();
    if (fresh !== null && nodeOf(store.model(), fresh.id) !== null) {
      if (store.sequence() === fresh.sequence) store.rollback();
      else store.commit((model) => removeEntity(model, fresh.id));
    }
  }

  /**
   * Leave the open edit by its Cancel: a clean draft cancels silently, a
   * dirty one gets the standard discard question.
   */
  async function cancelEdit() {
    if (!(await confirmDiscard())) return;
    endEditSession();
  }

  /**
   * Create an entity, filed into the selected container, at the top of
   * the tree when nothing is selected, and open the editor on it.
   * @param {string} code
   */
  async function createEntity(code) {
    if (!(await confirmDiscard())) return;
    endEditSession();
    const parent = store.selection();
    const outcome = store.commit((model) => addEntity(model, code, { parent }));
    if (!toastRefusal('Could not create', outcome)) return;
    if (parent !== null) store.setExpanded(parent, true);
    store.select(outcome.entity.id);
    freshCreation = { id: outcome.entity.id, sequence: store.sequence() };
    editor.beginEdit();
  }

  /**
   * Create an entity related to the subject: the new empty entity and its
   * relationship in one step, filed inside the subject, the editor opened
   * on it. Cancelling removes both.
   * @param {string} subjectId
   * @param {string} code
   * @param {{ typeId: string, direction: 'outgoing'|'incoming' }} form
   */
  async function createRelated(subjectId, code, form) {
    if (!(await confirmDiscard())) return;
    endEditSession();
    const offer = relatedTypeOffer(store.model(), subjectId).find((offered) => offered.code === code);
    const admissible = offer?.forms.some(
      (offered) => offered.typeId === form.typeId && offered.direction === form.direction
    );
    if (!admissible) {
      dialogs.toast('Could not add the relationship', 'The metamodel does not allow it.');
      return;
    }

    /** @type {import('./model.js').Outcome & { entity?: import('./model.js').Entity }} */
    const outcome = store.commit((model) => {
      const created = addEntity(model, code, { parent: subjectId });
      if (!created.ok) return created;
      const related =
        form.direction === 'outgoing'
          ? relate(model, form.typeId, subjectId, created.entity.id)
          : relate(model, form.typeId, created.entity.id, subjectId);
      return related.ok ? { ok: true, entity: created.entity } : related;
    });
    if (!toastRefusal('Could not create', outcome)) return;
    store.setExpanded(subjectId, true);
    store.select(outcome.entity.id);
    freshCreation = { id: outcome.entity.id, sequence: store.sequence() };
    editor.beginEdit();
  }

  /**
   * Create a folder, named in a dialog, filed like an entity. A blank
   * name creates nothing.
   */
  async function createFolder() {
    if (!(await confirmDiscard())) return;
    endEditSession();
    const name = (await dialogs.prompt({ title: 'New folder', label: 'Name', confirmLabel: 'Create' }))?.trim();
    if (!name) return;
    const parent = store.selection();
    const outcome = store.commit((model) => addFolder(model, name, { parent }));
    if (!toastRefusal('Could not create', outcome)) return;
    if (parent !== null) store.setExpanded(parent, true);
    store.select(outcome.folder.id);
  }

  /**
   * Edit what is selected: an entity's attributes, the project's where
   * nothing is selected, and a folder's one attribute, its name, through
   * the rename prompt.
   */
  function editSelection() {
    if (editor.editing()) return;
    store.revealSelection();
    const ids = store.selected();
    if (ids.length > 1) {
      const code = bulkType(ids);
      if (code !== null) editor.beginBulkEdit(code, ids);
      return;
    }
    const node = nodeOf(store.model(), store.selection());
    if (node?.kind === 'folder') return renameSelection();
    return editor.beginEdit();
  }

  /**
   * The one entity type a selection of several holds, or null where the
   * rows are of several types or a folder is among them.
   * @param {string[]} ids
   * @returns {string|null}
   */
  function bulkType(ids) {
    const types = new Set(ids.map((id) => nodeOf(store.model(), id)).map((node) => (node?.kind === 'entity' ? node.type : null)));
    return types.size === 1 && !types.has(null) ? [...types][0] : null;
  }

  /**
   * Apply a bulk edit: the filled fields on every entity named, as one
   * step. A filled choice that hides a group holding values on some of
   * them clears those, after one question with the count, as a single
   * save does. The toast after names what was set on how many and
   * offers Undo.
   * @param {string} code
   * @param {string[]} ids
   * @param {Object<string, string>} values  the filled fields alone
   * @returns {Promise<boolean>}
   */
  async function saveBulkEdit(code, ids, values) {
    const keys = Object.keys(values);
    if (keys.length === 0) return true;
    const groups = groupsOf(code).filter((group) => group.when);
    const clearing = new Map();
    for (const id of ids) {
      const node = nodeOf(store.model(), id);
      if (!node || node.kind !== 'entity') continue;
      const merged = { ...node.attributes, ...values };
      const doomed = groups
        .filter((group) => groupShown(group, node.attributes) && !groupShown(group, merged))
        .flatMap((group) => group.attributes.map((definition) => definition.key))
        .filter((key) => (node.attributes[key] ?? '') !== '' && !(key in values));
      if (doomed.length > 0) clearing.set(id, doomed);
    }
    if (clearing.size > 0) {
      const confirmed = await dialogs.confirm({
        title: 'Clear values that no longer apply?',
        message: `Saving clears values under a choice no longer in force on ${plural(clearing.size, 'entity')}.`,
        confirmLabel: 'Save',
        cancelLabel: 'Keep editing',
        danger: true,
      });
      if (!confirmed) return false;
    }
    const outcome = store.commit((model) => {
      for (const id of ids) {
        const updated = updateEntity(model, id, values);
        if (!updated.ok) return updated;
        const doomed = clearing.get(id);
        if (doomed) {
          const removed = removeAttributes(model, id, doomed);
          if (!removed.ok) return removed;
        }
      }
      return { ok: true };
    });
    if (!toastRefusal('Could not save', outcome)) return false;
    const named = keys.map((key) => attributesFor(code).find((definition) => definition.key === key)?.name ?? key);
    dialogs.toast(`${named.join(' and ')} set on ${plural(ids.length, ENTITY_TYPES[code].name.toLowerCase())}`, 'Every one of them holds the values now.', { label: 'Undo', onPick: () => store.undo() });
    return true;
  }

  /** Rename the selected folder. A blank or unchanged name changes nothing. */
  async function renameSelection() {
    const node = nodeOf(store.model(), store.selection());
    if (!node || node.kind !== 'folder') return;
    const name = (
      await dialogs.prompt({ title: 'Rename folder', label: 'Name', value: node.name, confirmLabel: 'Rename' })
    )?.trim();
    if (!name || name === node.name) return;
    store.commit((model) => renameFolder(model, node.id, name));
  }

  /**
   * Leave the open edit by the key that means leave: a clean draft
   * cancels silently, a dirty one gets the standard discard question.
   */
  async function escapeEdit() {
    if (!editor.editing()) return;
    if (!(await confirmDiscard())) return;
    endEditSession();
  }

  /** @type {import('./overlay.js').Entry|null} */
  let createMenu = null;

  /**
   * The creation offer, generated from the metamodel, grouped by pillar.
   * @param {{ anchor?: HTMLElement, at?: { x: number, y: number } }} [invocation]
   */
  function toggleCreateMenu(invocation = {}) {
    if (createMenu) {
      overlay.close(createMenu);
      return;
    }
    createMenu = openMenu({
      overlay,
      label: 'New entity',
      anchor: invocation.anchor ?? null,
      at: invocation.at ?? null,
      items: Object.values(ENTITY_TYPES).map((type) => ({
        label: type.name,
        group: PILLARS[type.pillar],
        icon: TYPE_ICONS[type.code],
        pillar: type.pillar,
        hint: type.code,
        onPick: () => createEntity(type.code),
      })),
      onClose: () => {
        createMenu = null;
      },
    });
  }

  /** @type {import('./overlay.js').Entry|null} */
  let relatedMenu = null;

  /**
   * The new-related offer, seen from the selection as the relationship
   * list is: the outgoing forms first, where the selection is the
   * source, then the incoming, under the two words the list uses. Each
   * entry is the type the new entity takes with the relationship as its
   * hint, in pillar order within its group, so a type admitting the
   * relationship both ways stands once in each.
   * @param {{ anchor?: HTMLElement, at?: { x: number, y: number } }} [invocation]
   */
  function toggleRelatedMenu(invocation = {}) {
    if (relatedMenu) {
      overlay.close(relatedMenu);
      return;
    }
    const subjectId = store.selection();
    const offer = relatedTypeOffer(store.model(), subjectId);
    if (offer.length === 0) return;

    const items = ['outgoing', 'incoming'].flatMap((direction) =>
      offer.flatMap(({ code, forms }) => {
        const type = ENTITY_TYPES[code];
        return forms
          .filter((form) => form.direction === direction)
          .map((form) => ({
            label: type.name,
            group: direction === 'outgoing' ? 'Outgoing' : 'Incoming',
            icon: TYPE_ICONS[code],
            pillar: type.pillar,
            hint: RELATIONSHIP_TYPES[form.typeId].label,
            onPick: () => createRelated(subjectId, code, form),
          }));
      })
    );

    relatedMenu = openMenu({
      overlay,
      label: 'New related entity',
      anchor: invocation.anchor ?? null,
      at: invocation.at ?? null,
      items,
      onClose: () => {
        relatedMenu = null;
      },
    });
  }

  /**
   * Select a node, the draft guard first.
   * @param {string|null} id
   * @returns {Promise<boolean>} whether the selection landed
   */
  async function selectNode(id) {
    if (store.selection() === id && store.selected().length <= 1) return true;
    if (pinned(id)) return false;
    if (!(await confirmDiscard())) return false;
    endEditSession();
    store.select(id);
    return true;
  }

  /**
   * Whether the selection is pinned by the mode open, so a move to any
   * other row is refused. A picking pins its subject, an edit the row
   * being edited, and the library pins nothing, since under it the
   * selection is the import target. The tree under a mode does only what
   * the mode asks of it, and the mode is left by its own buttons.
   * @param {string|null} id  the row asked for
   */
  function pinned(id) {
    const mode = store.mode();
    if (mode === 'picking') return id !== store.picker().subject;
    if (mode === 'editing' || mode === 'view' || mode === 'drawing') return id !== store.selection();
    return false;
  }

  /**
   * Select several rows, the draft guard first.
   * @param {string[]} ids
   * @param {string} anchorId
   * @returns {Promise<boolean>} whether the selection landed
   */
  async function selectRows(ids, anchorId) {
    if (pinned(anchorId)) return false;
    if (!(await confirmDiscard())) return false;
    endEditSession();
    store.selectMany(ids, anchorId);
    return true;
  }

  /**
   * Add a row to the selection or remove it, the draft guard first.
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async function toggleRow(id) {
    if (pinned(id)) return false;
    if (!(await confirmDiscard())) return false;
    endEditSession();
    store.toggleSelected(id);
    return true;
  }

  /**
   * A refused change is told in passing: it altered nothing and needs no
   * answer.
   * @param {string} title
   * @param {{ ok: boolean, reason?: string }} outcome
   * @returns {boolean} whether it went through
   */
  function toastRefusal(title, outcome) {
    if (!outcome.ok) dialogs.toast(title, outcome.reason ?? 'That is not allowed.');
    return outcome.ok;
  }

  /**
   * File a node in a parent. A model change like any other: undoable, and
   * it marks the project unsaved.
   * @param {string} id
   * @param {string|null} parentId
   */
  function fileNode(id, parentId) {
    const ids = Array.isArray(id) ? inTreeOrder(id) : [id];
    toastRefusal('Could not move', store.commit((model) => {
      for (const held of ids) {
        const outcome = file(model, held, parentId);
        if (!outcome.ok) return outcome;
      }
      return { ok: true };
    }));
  }

  /** Mark the selection as cut, or forget the mark when the selection is the cut row. */
  function cutSelection() {
    store.revealSelection();
    const ids = store.selected();
    if (ids.length === 0) return;
    store.setCut(ids.join() === store.cut().join() ? [] : ids);
  }

  /** Mark the selection as copied, held for a paste. */
  function copySelection() {
    store.revealSelection();
    const ids = store.selected();
    if (ids.length > 0) store.setCopied(ids);
  }

  /**
   * The marked rows in the tree's own order, a row whose ancestor is
   * marked too left out, since the ancestor carries it.
   * @param {string[]} ids
   * @returns {string[]}
   */
  function inTreeOrder(ids) {
    const marked = new Set(ids);
    const carried = (id) => {
      for (let held = nodeOf(store.model(), id)?.parent; held !== null && held !== undefined; held = nodeOf(store.model(), held)?.parent) if (marked.has(held)) return true;
      return false;
    };
    return filedBeneath(store.model(), null).map((node) => node.id).filter((id) => marked.has(id) && !carried(id));
  }

  /**
   * Paste what is held: copies of the copied rows inside the selection,
   * selected once made and the mark kept for another paste, or the cut
   * rows filed under the selection as a drop would, the cut then
   * forgotten. One step either way. A refusal is told and keeps the mark.
   */
  function pasteHeld() {
    store.revealSelection();
    const target = store.selection();
    const marked = new Set(store.copied());
    if (marked.size > 0) {
      // A folder stands for its contents and an entity for itself: a
      // marked folder is copied whole and whatever is marked inside it is
      // carried by that copy, a marked entity is copied alone, and a
      // marked row under a marked entity lands under that entity's copy.
      const model = store.model();
      const markedAbove = (id) => {
        for (let held = nodeOf(model, id)?.parent; held !== null && held !== undefined; held = nodeOf(model, held)?.parent) if (marked.has(held)) return held;
        return null;
      };
      const order = filedBeneath(model, null).map((node) => node.id).filter((id) => marked.has(id));
      const made = new Map();
      const roots = [];
      const outcome = store.commit((live) => {
        for (const id of order) {
          const above = markedAbove(id);
          if (above !== null && nodeOf(live, above)?.kind === 'folder') continue;
          const node = nodeOf(live, id);
          const held = copyNode(live, id, above === null ? target : made.get(above), { subtree: node.kind === 'folder' });
          if (!held.ok) return held;
          for (const [original, copy] of held.mapping) made.set(original, copy);
          if (above === null) roots.push(held.id);
        }
        // A relationship travels with the pair: where both ends were copied
        // it is made between the copies, and one to anything left behind is not.
        for (const relationship of [...live.relationships.values()]) {
          if (!made.has(relationship.source) || !made.has(relationship.target)) continue;
          const related = relate(live, relationship.type, made.get(relationship.source), made.get(relationship.target));
          if (!related.ok) return related;
        }
        return { ok: true };
      });
      if (toastRefusal('Could not paste', outcome)) store.selectMany(roots, roots[roots.length - 1]);
      return;
    }
    const cut = inTreeOrder(store.cut());
    if (cut.length === 0) return;
    const outcome = store.commit((model) => {
      for (const id of cut) {
        const held = file(model, id, target);
        if (!held.ok) return held;
      }
      return { ok: true };
    });
    if (toastRefusal('Could not paste', outcome)) store.setCut([]);
  }

  /**
   * Place a node directly before or after another, adopting its parent.
   * @param {string} id
   * @param {string} targetId
   * @param {'before'|'after'} position
   */
  function placeNode(id, targetId, position) {
    const ids = Array.isArray(id) ? inTreeOrder(id) : [id];
    const ordered = position === 'after' ? [...ids].reverse() : ids;
    toastRefusal('Could not move', store.commit((model) => {
      for (const held of ordered) {
        const outcome = placeBeside(model, held, targetId, position);
        if (!outcome.ok) return outcome;
      }
      return { ok: true };
    }));
  }

  /**
   * Select a row with everything filed under it, opened so the selection
   * is in view. The software's own addition to the tree pattern.
   * @param {string|null} id  the row, or the project row for the whole tree
   */
  function selectBelow(id) {
    if (!store.hasProject()) return;
    store.revealSelection();
    const model = store.model();
    const beneath = filedBeneath(model, id).map((node) => node.id);
    if (id === null && beneath.length === 0) return;
    for (const held of [id, ...beneath]) if (held !== null && childrenOf(model, held).length > 0 && !store.isExpanded(held)) store.setExpanded(held, true);
    if (id === null) store.setProjectExpanded(true);
    const ids = id === null ? beneath : [id, ...beneath];
    store.selectMany(ids, ids[0]);
  }

  /** Change places with the sibling above. */
  function moveUp() {
    store.revealSelection();
    const id = store.selection();
    const node = nodeOf(store.model(), id);
    if (!node) return;
    const siblings = childrenOf(store.model(), node.parent);
    const index = siblings.findIndex((sibling) => sibling.id === id);
    if (index <= 0) return;
    store.commit((model) => placeBeside(model, id, siblings[index - 1].id, 'before'));
  }

  /** Change places with the sibling below. */
  function moveDown() {
    store.revealSelection();
    const id = store.selection();
    const node = nodeOf(store.model(), id);
    if (!node) return;
    const siblings = childrenOf(store.model(), node.parent);
    const index = siblings.findIndex((sibling) => sibling.id === id);
    if (index < 0 || index >= siblings.length - 1) return;
    store.commit((model) => placeBeside(model, id, siblings[index + 1].id, 'after'));
  }

  /**
   * Open what the row holds: an entity opens for editing, a folder opens
   * its name, the project row its own. Reached by Enter, Space, or a
   * double click; the selection moves there first, guarded.
   * @param {string|null} id
   */
  async function activateNode(id) {
    if (!(await selectNode(id))) return;
    const node = nodeOf(store.model(), store.selection());
    if (node === null) {
      if (store.hasProject() && store.selection() === null) editor.beginEdit();
      return;
    }
    if (node.kind === 'entity') editor.beginEdit();
    else await renameSelection();
  }

  /**
   * The review of one event on a record: the entity added or changed
   * since written into the record with its digest, the one removed since
   * struck out, as one change the history can undo.
   * @param {string} id
   * @param {{ key: string, relationship: string }} definition
   * @param {string} entryId
   */
  function markReviewed(id, definition, entryId) {
    const node = nodeOf(store.model(), id);
    const attributes = node && node.kind === 'entity' ? node.attributes : {};
    const digestKey = digestKeyOf(definition);
    const reviewed = reviewedRecord({ record: attributes[definition.key], digests: attributes[digestKey] }, store.model(), id, definition.relationship, entryId);
    return toastRefusal('Could not mark reviewed', store.commit((model) => updateEntity(model, id, { [definition.key]: reviewed.record, [digestKey]: reviewed.digests })));
  }

  /**
   * Apply an entity's confirmed draft. The first save of a pristine
   * creation makes it an ordinary entity: from here on, Cancel keeps it.
   * The project's own draft goes through saveProjectEdit.
   * @param {string} id
   * @param {Object<string, string>} values
   * @returns {boolean}
   */
  function saveEdit(id, values) {
    const outcome = store.commit((model) => updateEntity(model, id, values));
    if (outcome.ok && freshCreation !== null && freshCreation.id === id) freshCreation = null;
    return outcome.ok;
  }

  /**
   * Delete the selection, asking first. A folder deletion takes every
   * folder and entity filed in it. An entity deletion severs the entity's
   * relationships and takes what it owns through composition, the
   * entities that will go stated before they go. A pristine creation
   * collapses without a question, having nothing to lose; one typed into
   * gets the discard question instead.
   */
  async function deleteSelection() {
    store.revealSelection();
    const ids = store.selected();
    if (ids.length > 1) {
      const question = deletionQuestion(store.model(), ids);
      const confirmed = await dialogs.confirm({
        title: question.title,
        message: question.message,
        body: question.doomed.length > 0 ? el('ul', { className: 'doomed-list' }, question.doomed.map((entity) => el('li', { className: 'mono', text: designated(entity) }))) : undefined,
        confirmLabel: 'Delete',
        danger: true,
      });
      if (!confirmed) return;
      endEditSession();
      store.commit((model) => {
        for (const id of inTreeOrder(ids)) {
          const node = nodeOf(model, id);
          if (!node) continue;
          const removed = node.kind === 'folder' ? removeFolder(model, id) : removeEntity(model, id);
          if (!removed.ok) return removed;
        }
        return { ok: true };
      });
      return;
    }
    const id = store.selection();
    const node = nodeOf(store.model(), id);
    if (!node) return;

    if (freshCreation !== null && freshCreation.id === id) {
      if (!(await confirmDiscard())) return;
      endEditSession();
      return;
    }

    const question = deletionQuestion(store.model(), id);
    const list =
      question.doomed.length > (node.kind === 'folder' ? 0 : 1)
        ? el('ul', { className: 'doomed-list' }, question.doomed.map((entity) => el('li', { className: 'mono', text: designated(entity) })))
        : undefined;
    const confirmed = await dialogs.confirm({
      title: question.title,
      message: question.message,
      body: list,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!confirmed) return;

    endEditSession();
    store.commit((model) => (node.kind === 'folder' ? removeFolder(model, id) : removeEntity(model, id)));
  }

  /**
   * Apply the project's confirmed draft. A choice the entities read
   * through their project attributes, changed, removes what they held
   * under the old one, and asks first with the count.
   * @param {Object<string, string>} values
   * @returns {Promise<boolean>}
   */
  async function saveProjectEdit(values) {
    const sweep = projectSweep(store.model(), values);
    if (sweep.count > 0) {
      const confirmed = await dialogs.confirm({
        title: 'Clear values that no longer apply?',
        message: `Saving clears ${sweep.text}.`,
        confirmLabel: 'Save',
        cancelLabel: 'Keep editing',
        danger: true,
      });
      if (!confirmed) return false;
    }
    return store.commit((model) => {
      const named = renameProject(model, (values.name ?? model.name).trim());
      if (!named.ok) return named;
      for (const [key, value] of Object.entries(values)) {
        if (key === 'name') continue;
        const set = setProjectAttribute(model, key, value);
        if (!set.ok) return set;
      }
      for (const { id, keys } of sweep.entities) {
        const removed = removeAttributes(model, id, keys);
        if (!removed.ok) return removed;
      }
      return { ok: true };
    }).ok;
  }

  /**
   * Open a view over the workspace. An open edit gets the discard
   * question first, as any move away from it does.
   * @param {string} id
   */
  async function openView(id) {
    if (!store.hasProject() || !VIEWS.some((view) => view.id === id)) return;
    if (!(await confirmDiscard())) return;
    endEditSession();
    store.setViewReturn(null);
    store.openView(id);
  }

  function closeView() {
    store.closeView();
  }

  /**
   * An entity chosen in a view: the view closes, the entity opens in the
   * editor, and the editor keeps the way back to the row it came from.
   * @param {string} id
   */
  function openFromView(id) {
    const open = store.view();
    if (open === null || nodeOf(store.model(), id) === null) return;
    const view = VIEWS.find((held) => held.id === open.id);
    store.setViewReturn({ id: open.id, name: view?.name ?? open.id, section: open.section, rowId: id });
    store.closeView();
    store.select(id);
  }

  /** Back to the view an entity was chosen from, at the same section. */
  async function returnToView() {
    const back = store.viewReturn();
    if (back === null) return;
    if (!(await confirmDiscard())) return;
    endEditSession();
    store.openView(back.id, back.section);
  }

  /**
   * Ask before a save removes what a choice no longer shows: the groups
   * hidden while still holding values, by the value they stood under.
   * @param {Array<{ name: string, value: string }>} entries
   * @returns {Promise<boolean>}
   */
  async function confirmRemoval(entries) {
    return dialogs.confirm({
      title: 'Clear values that no longer apply?',
      message: `Saving clears ${removalText(entries)}`,
      confirmLabel: 'Save',
      cancelLabel: 'Keep editing',
      danger: true,
    });
  }

  /**
   * Start the add-relationship workflow pinned to the selected entity.
   * Asking again for the same subject closes it instead.
   */
  async function relateSelection() {
    if (store.picker() !== null) return;
    const subjectId = store.selection();
    if (relationshipOptions(store.model(), subjectId).length === 0) return;
    if (!(await confirmDiscard())) return;
    endEditSession();
    store.beginPicking(subjectId);
    store.revealSelection();
  }

  /**
   * Commit the picked relationships as one step: each pick as the
   * relationship its pair means, its only option, the chosen one, or the
   * first on offer. One undo removes them all; a pick the model no longer
   * allows is dropped.
   * @param {string} subjectId
   * @param {Array<{ id: string, form: { typeId: string, direction: string }|null }>} picks
   */
  function completeRelate(subjectId, picks) {
    let related = 0;
    const reasons = new Set();
    store.commit((model) => {
      for (const { id, form } of pickedRows(model, { subject: subjectId, picks })) {
        if (form === null) {
          const held = relationshipsOf(model, subjectId);
          const between = held.outgoing.some((relationship) => relationship.target === id) || held.incoming.some((relationship) => relationship.source === id);
          reasons.add(between ? `${id} is already related to ${subjectId}.` : `The metamodel allows nothing between ${subjectId} and ${id}.`);
          continue;
        }
        const outcome = form.direction === 'outgoing' ? relate(model, form.typeId, subjectId, id) : relate(model, form.typeId, id, subjectId);
        if (outcome.ok) related += 1;
        else reasons.add(outcome.reason);
      }
      return related > 0 ? { ok: true } : { ok: false, reason: 'Nothing could be related.' };
    });
    if (related < picks.length) {
      const dropped = picks.length - related;
      dialogs.toast(`Could not add ${plural(dropped, 'relationship')}`, [...reasons].join(' '));
    }
    store.endPicking();
  }

  /**
   * Remove a relationship, asking first, the fact stated as it reads.
   * Both entities stay; undo restores the relationship.
   * @param {import('./model.js').Relationship} relationship
   */
  async function removeRelationship(relationship) {
    const confirmed = await dialogs.confirm({
      title: 'Remove the relationship?',
      message: `${relationship.source} ${RELATIONSHIP_TYPES[relationship.type].label} ${relationship.target}. Both entities are kept.`,
      confirmLabel: 'Remove',
      danger: true,
    });
    if (!confirmed) return;
    store.commit((model) => unrelate(model, relationship.type, relationship.source, relationship.target));
  }

  /**
   * The question asked before unsaved work would be replaced.
   * @param {string} confirmLabel
   * @returns {Promise<boolean>}
   */
  async function confirmDiscardProject(confirmLabel) {
    if (!store.dirty()) return true;
    return dialogs.confirm({
      title: 'Replace the project?',
      message: 'The open project has changes that are not saved to a file. They are lost when it is replaced.',
      confirmLabel,
      cancelLabel: 'Cancel',
      danger: true,
    });
  }

  /**
   * Create a project: from the landing, one action and it exists,
   * unconfigured, its name empty. Over an open project, the questions
   * come first.
   */
  async function newProject() {
    if (!(await confirmDiscard())) return;
    if (!(await confirmDiscardProject('Discard and start over'))) return;
    endEditSession();
    store.replaceProject(createModel());
  }

  /**
   * Save the copy a failed restore set aside as a file, as the retention
   * holds it: the project it carried where the copy has that shape, the
   * text itself otherwise. Named through the question a save asks,
   * prefilled from the name the copy carries where one can be read. The
   * copy stays in the browser until it is discarded.
   */
  async function saveAsideCopy() {
    const copy = await store.aside();
    if (copy === null) {
      dialogs.toast('No copy found', 'Nothing is set aside in browser storage.');
      return;
    }
    const text = typeof copy === 'string' ? copy : JSON.stringify(/** @type {{ project?: unknown }} */ (copy).project ?? copy, null, 2);
    const fallback = 'Set-aside copy';
    const typed = await dialogs.prompt({
      title: 'Save the copy',
      label: 'File name',
      value: stem(asideName(copy, text) ?? fallback),
      confirmLabel: 'Save',
      preview: (value) => `The file is saved to your downloads as ${filenameFor(value.trim() || fallback)}.`,
    });
    if (typed === null) return;
    const filename = filenameFor(typed.trim() || fallback);
    saveFile(filename, text, 'application/json');
    dialogs.toast('Copy saved', `The file is saved to your downloads as ${filename}.`);
  }

  /** The filename a name makes, without its extension, as a field prefills it. */
  const stem = (name) => filenameFor(name).replace(/\.json$/, '');

  /** The name a set-aside copy carries, where one can be read, else null. */
  function asideName(copy, text) {
    const held = typeof copy === 'object' && copy !== null ? copy.project : null;
    let name = held && typeof held === 'object' ? held.name : undefined;
    if (typeof name !== 'string') {
      try {
        name = JSON.parse(text)?.name;
      } catch {
        name = undefined;
      }
    }
    return typeof name === 'string' && name.trim() !== '' ? name : null;
  }

  /** Discard the set-aside copy, asking first. Nothing else changes. */
  async function discardAside() {
    const confirmed = await dialogs.confirm({
      title: 'Discard the copy?',
      message: 'The copy set aside in browser storage is removed. Nothing else changes.',
      confirmLabel: 'Discard',
      cancelLabel: 'Cancel',
      danger: true,
    });
    if (!confirmed) return;
    await store.discardAside();
  }

  /**
   * Clear the software's data from this browser: asked first, told
   * plainly what goes, and what more goes when the open project has
   * changes not saved to a file. The landing follows.
   */
  async function clearBrowserData() {
    if (!(await confirmDiscard())) return;
    const message = store.dirty()
      ? 'This clears everything openconformity keeps in this browser, the project held between sessions, the theme, and whether draw.io asks before opening. The open project has unsaved changes, and they are lost too. Files you saved are not affected.'
      : 'This clears everything openconformity keeps in this browser, the project held between sessions, the theme, and whether draw.io asks before opening. Files you saved are not affected.';
    const confirmed = await dialogs.confirm({
      title: 'Clear stored data',
      message,
      confirmLabel: 'Clear',
      cancelLabel: 'Cancel',
      danger: true,
    });
    if (!confirmed) return;
    endEditSession();
    store.clearBrowserData();
  }

  /**
   * @returns {Promise<File|null>} the file the user picked, or null
   */
  function pickFile() {
    return new Promise((resolve) => {
      fileInput.onchange = () => {
        const file = fileInput.files[0] ?? null;
        fileInput.value = '';
        resolve(file);
      };
      fileInput.oncancel = () => resolve(null);
      fileInput.click();
    });
  }

  /**
   * @param {import('./files.js').LoadResult} result
   */
  async function presentRefusal(result) {
    const body = result.problems?.length
      ? el('ul', { className: 'doomed-list' }, result.problems.map((problem) => el('li', { text: problem })))
      : null;
    await dialogs.open({
      title: 'The file could not be opened',
      message: result.statement,
      body,
      actions: [{ label: 'Close', value: null, kind: 'secondary' }],
    });
  }

  /**
   * Open a project file: the questions, the picker, the gates, the
   * clearing of what the file holds under choices not in force, and the
   * statements of what a migration preserved or left unplaced and of
   * what this version does not present.
   */
  async function openProjectFlow() {
    if (!(await confirmDiscard())) return;
    if (!(await confirmDiscardProject('Discard and open'))) return;

    const file = await pickFile();
    if (file === null) return;
    let text;
    try {
      text = await file.text();
    } catch {
      dialogs.toast('Could not open', 'The browser could not read the file.');
      return;
    }
    const result = openProject(text);
    if (!result.ok) {
      await presentRefusal(result);
      return;
    }
    if (!(await clearHidden(result.model))) return;
    fillDigests(result.model);

    endEditSession();
    store.replaceProject(result.model);
    if (result.notices.length > 0) {
      await dialogs.open({
        title: 'The file was updated',
        message: 'The file came from an earlier version and was brought up to date. Check the following, which was kept as written:',
        body: el('ul', { className: 'doomed-list' }, result.notices.map((notice) => el('li', { text: notice }))),
        actions: [{ label: 'Close', value: null, kind: 'secondary' }],
      });
    }
    await stateUnknown(result.model);
  }

  /**
   * Ask before a file holding values under choices not in force is
   * opened, listing them by type and the value they stood under, and
   * clear them from the model on confirmation. Declining opens nothing.
   * @param {import('./model.js').Model} model
   * @returns {Promise<boolean>}
   */
  async function clearHidden(model) {
    const hidden = hiddenContent(model);
    if (hidden.count === 0) return true;
    const confirmed = await dialogs.confirm({
      title: 'Clear values that no longer apply?',
      message: 'This file holds values filled in under a setting the project does not use, so they cannot be shown. Opening clears them, and saving writes the file without them.',
      body: el('ul', { className: 'doomed-list' }, hidden.lines.map((line) => el('li', { text: line }))),
      confirmLabel: 'Clear and open',
      danger: true,
    });
    if (!confirmed) return false;
    for (const { id, keys } of hidden.entities) removeAttributes(model, id, keys);
    return true;
  }

  /**
   * State, once a file is open, the content it holds that this version
   * does not present, by where it sits, kept as written.
   * @param {import('./model.js').Model} model
   */
  async function stateUnknown(model) {
    const unknown = unknownContent(model);
    if (unknown.length === 0) return;
    const where = ({ id, keys }) => `${id === null ? 'Project' : designated(/** @type {import('./model.js').Entity} */ (nodeOf(model, id)))}  ${keys.join(', ')}`;
    await dialogs.open({
      title: 'The file holds content this version does not show',
      message: 'It is kept as written and saved with the project. Where it sits:',
      body: el('ul', { className: 'doomed-list' }, unknown.map((entry) => el('li', { className: 'mono', text: where(entry) }))),
      actions: [{ label: 'Close', value: null, kind: 'secondary' }],
    });
  }

  /**
   * Import from a library: the picker over the editor pane, opened once
   * any edit in progress is settled, and left open to work through.
   */
  async function importFromLibrary() {
    if (!store.hasProject()) return;
    if (!(await confirmDiscard())) return;
    endEditSession();
    store.setLibraryOpen(true);
  }

  /**
   * Import from a project: a project file picked and read through the
   * gates a project passes, a refusal presented as on opening, then the
   * picker opened over the editor pane on that project alone, the
   * project as the one catalogue row, labelled as the navigator labels
   * a project, and kept nowhere else. An older file migrates on the
   * way, silently, since it is not opened as the project.
   */
  async function importFromFile() {
    if (!store.hasProject()) return;
    const file = await pickFile();
    if (file === null) return;
    let text;
    try {
      text = await file.text();
    } catch {
      dialogs.toast('Could not open', 'The browser could not read the file.');
      return;
    }
    const result = openProject(text);
    if (!result.ok) {
      await presentRefusal(result);
      return;
    }
    const name = projectLabel(result.model) || 'Untitled';
    const framed = fileAsCatalogue(result.model, name);
    if (!framed.ok) {
      dialogs.toast('Could not import', framed.reason ?? 'The file could not be shown as a catalogue.');
      return;
    }
    if (!(await confirmDiscard())) return;
    endEditSession();
    store.setLibraryOpen(true, { model: result.model, name, rootId: framed.id });
  }

  /**
   * The picks copied into the project where the selection stands, as one
   * change the history can undo. The copies are first made on a trial
   * copy of the project, and what they would hold under choices not in
   * force is asked about and cleared with the import, as a file is on
   * opening.
   */
  async function importPicks(chosen) {
    const trial = loadProject(toFileObject(store.model()));
    if (!trial.ok) {
      dialogs.toast('Could not import', 'The open project does not pass the checks a file must pass, so nothing was imported.');
      return;
    }
    const tried = importInto(trial.model, chosen.library, chosen.picks, store.selection());
    if (!tried.ok) {
      toastRefusal('Could not import', tried);
      return;
    }
    const hidden = hiddenContent(trial.model);
    if (hidden.count > 0) {
      const confirmed = await dialogs.confirm({
        title: 'Clear values that no longer apply?',
        message: 'Some of the picks were filled in under a setting this project does not use, so those values cannot be shown here. Importing clears them and keeps everything else.',
        body: el('ul', { className: 'doomed-list' }, hidden.lines.map((line) => el('li', { text: line }))),
        confirmLabel: 'Clear and import',
        danger: true,
      });
      if (!confirmed) return;
    }
    const outcome = store.commit((model) => {
      const result = importInto(model, chosen.library, chosen.picks, store.selection());
      if (!result.ok) return result;
      for (const { id, keys } of hidden.entities) removeAttributes(model, id, keys);
      return result;
    });
    if (!outcome.ok) {
      toastRefusal('Could not import', outcome);
      return;
    }
    const copies = outcome.added.map((id) => nodeOf(store.model(), id));
    const entities = copies.filter((node) => node?.kind === 'entity').length;
    const folders = copies.length - entities;
    const r = outcome.related;
    const parts = [entities > 0 ? plural(entities, 'entity') : '', folders > 0 ? plural(folders, 'folder') : '', r > 0 ? plural(r, 'relationship') : ''].filter(Boolean);
    dialogs.toast('Imported', `${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0]} added to the project.`);
    if (store.selection() !== null) store.setExpanded(store.selection(), true);
  }

  function closeLibrary() {
    store.setLibraryOpen(false);
  }

  /**
   * Load the bundled example project. It rides with the software as a
   * file-shaped object and goes through the same gates as a file the
   * user picked.
   */
  async function loadExample() {
    if (!(await confirmDiscard())) return;
    if (!(await confirmDiscardProject('Discard and load the example'))) return;

    const result = loadProject(EXAMPLE_PROJECT);
    if (!result.ok) {
      await presentRefusal(result);
      return;
    }
    if (!(await clearHidden(result.model))) return;
    fillDigests(result.model);
    endEditSession();
    store.replaceProject(result.model);
    await stateUnknown(result.model);
  }

  /**
   * Save the project as a downloaded file, asking every time for the
   * file's name, prefilled from the project's name and previewed live
   * as the filename it makes. The project's own name is never touched.
   * Cancel costs nothing, no download and no pointer move. Under a mode
   * the action stands down, so no file is saved with work half done.
   */
  async function saveProject() {
    if (!store.hasProject()) return;
    if (store.mode() !== null) return;
    const fallback = store.model().name;
    const typed = await dialogs.prompt({
      title: 'Save project',
      label: 'File name',
      value: stem(fallback),
      confirmLabel: 'Save',
      preview: (value) => `The file is saved to your downloads as ${filenameFor(value.trim() || fallback)}.`,
    });
    if (typed === null) return;
    const filename = filenameFor(typed.trim() || fallback);
    saveFile(filename, serialise(store.model()), 'application/json');
    store.markSaved();
    dialogs.toast('Project saved', `The file is saved to your downloads as ${filename}.`);
  }

  /**
   * The metamodel diagram, exported for each theme and carried with the
   * software, opened in the theme the page is in.
   */
  /** The metamodel over the workspace, an edit in progress asked about first as a view asks. */
  async function openMetamodel() {
    if (!(await confirmDiscard())) return;
    endEditSession();
    store.openMetamodel();
  }

  function closeMetamodel() {
    store.closeMetamodel();
  }

  /** The About dialog; its content is chrome and lives in about.js. */
  function showAbout() {
    return aboutDialog(dialogs, store);
  }

  /** The Shortcuts dialog; its rows are the document's and live in shortcuts.js. */
  function showShortcuts() {
    return shortcutsDialog(dialogs);
  }

  /**
   * Undo. A pristine creation collapses instead: removing it is the undo
   * of the one change standing.
   */
  async function undo() {
    if (store.mode() !== null) return;
    if (!(await confirmDiscard())) return;
    if (freshCreation !== null) {
      endEditSession();
      return;
    }
    if (!store.canUndo()) return;
    endEditSession();
    store.undo();
  }

  async function redo() {
    if (store.mode() !== null) return;
    if (!(await confirmDiscard())) return;
    if (freshCreation !== null) {
      endEditSession();
      return;
    }
    if (!store.canRedo()) return;
    endEditSession();
    store.redo();
  }

  return {
    createEntity,
    createRelated,
    createFolder,
    editSelection,
    renameSelection,
    escapeEdit,
    toggleCreateMenu,
    toggleRelatedMenu,
    selectNode,
    selectRows,
    toggleRow,
    selectBelow,
    fileNode,
    cutSelection,
    copySelection,
    pasteHeld,
    saveBulkEdit,
    bulkType,
    placeNode,
    moveUp,
    moveDown,
    activateNode,
    saveEdit,
    saveProjectEdit,
    confirmRemoval,
    openView,
    closeView,
    openFromView,
    returnToView,
    cancelEdit,
    deleteSelection,
    relateSelection,
    completeRelate,
    removeRelationship,
    newProject,
    clearBrowserData,
    saveAsideCopy,
    discardAside,
    openProjectFlow,
    loadExample,
    markReviewed,
    importFromLibrary,
    importFromFile,
    importPicks,
    closeLibrary,
    saveProject,
    openMetamodel,
    closeMetamodel,
    showAbout,
    showShortcuts,
    undo,
    redo,
  };
}
