/**
 * The example project is a living fixture of the file format: it passes
 * the validator, the gates, and the replay exactly as a user's file
 * would, it is held in canonical form, and it round-trips byte-stable.
 * A schema or metamodel change that breaks the example fails here
 * before it misleads anyone. Run from this directory.
 */

import './shim.js';
import { EXAMPLE_PROJECT } from '../app/modules/example.js';
import { validate } from '../app/modules/validator.js';
import { loadProject, openProject, serialise, toFileObject } from '../app/modules/files.js';
import { ENTITY_TYPES, RELATIONSHIP_TYPES } from '../app/modules/metamodel.js';
import { addEntity } from '../app/modules/model.js';
import { attributesFor, groupsOf } from '../app/modules/attributes.js';
import { checkDrawing, embeddedModel } from '../app/modules/drawing.js';
import { createFlows } from '../app/modules/flows.js';
import { createStore } from '../app/modules/store.js';
import { ok, equal, deepEqual, summary } from './harness.js';
import { fakeStorage, stubEditor } from './helpers.js';

// --- V-TST-029 The example passes the gates a user's file passes (F-PER-001, F-PER-006) ---

const loaded = loadProject(EXAMPLE_PROJECT);
{
  const judged = validate(EXAMPLE_PROJECT, 2);
  ok(judged.ok, 'the example passes the schema-2 validator');
  ok(loaded.ok, 'the example passes the open gates and the replay');
  deepEqual(loaded.notices, [], 'with nothing migrated and nothing to flag');
}

// --- V-TST-030 It is held in canonical form and round-trips byte-stable (F-PER-001) ---

if (loaded.ok) {
  deepEqual(toFileObject(loaded.model), EXAMPLE_PROJECT, 'the shipped object is the canonical file form: what saving the example would write');
  const text = serialise(loaded.model);
  const reopened = openProject(text);
  ok(reopened.ok, 'the serialised example reopens');
  equal(serialise(reopened.model), text, 'byte-stable through a round trip');
}

// --- What the example holds (no requirement) ---------------------------------------

{
  equal(EXAMPLE_PROJECT.name, 'Example project', 'the example is the demo machine');
  deepEqual(EXAMPLE_PROJECT, JSON.parse(readFile('../sources/example.json')), 'and the module is a copy of sources/example.json, saved from the software');
  equal(EXAMPLE_PROJECT.folders.length, 16, 'sixteen folders');
  equal(EXAMPLE_PROJECT.entities.length, 91, 'ninety-one entities');
  equal(EXAMPLE_PROJECT.relationships.length, 166, 'a hundred and sixty-six relationships');

  const typesUsed = new Set(EXAMPLE_PROJECT.entities.map((entity) => entity.type));
  for (const code of Object.keys(ENTITY_TYPES)) {
    ok(typesUsed.has(code), `at least one ${code} is in the example`);
  }

  const formsUsed = new Set(EXAMPLE_PROJECT.relationships.map((relationship) => relationship.type));
  deepEqual(Object.keys(RELATIONSHIP_TYPES).filter((id) => !formsUsed.has(id)), [], 'every relationship form has an instance');

  ok(
    EXAMPLE_PROJECT.entities.every((entity) => {
      const defined = new Set(attributesFor(entity.type).map((definition) => definition.key));
      return Object.keys(entity.attributes).every((key) => defined.has(key));
    }),
    'every value the example carries stands under a key its type defines: the example follows the definitions, round by round'
  );
  ok(
    EXAMPLE_PROJECT.entities.every((entity) => !/S\d\/P\d/.test(entity.attributes.description ?? '')),
    'no risk rating rode along: rating is out of this build'
  );
}

// --- The assessment shows all three verdict states (no requirement) ------------------

{
  const verdicts = EXAMPLE_PROJECT.entities
    .filter((entity) => entity.type === 'ESR')
    .map((entity) => [entity.id, entity.attributes.applicable ?? null]);
  ok(verdicts.some(([, verdict]) => verdict === 'Yes'), 'an applicable requirement carries Yes');
  ok(verdicts.some(([, verdict]) => verdict === 'No'), 'one ruled out carries No');
  ok(verdicts.some(([, verdict]) => verdict === null), 'and one stands unassessed: the key is absent, not empty');

  const choices = new Set(
    attributesFor('ESR').find((definition) => definition.key === 'applicable').values
  );
  ok(
    verdicts.every(([, verdict]) => verdict === null || choices.has(verdict)),
    'every verdict recorded is one the definition offers'
  );

  for (const [id, verdict] of verdicts) {
    const entity = EXAMPLE_PROJECT.entities.find((held) => held.id === id);
    if (verdict === null) continue;
    ok(
      (entity.attributes.rationale ?? '').trim() !== '',
      `${id} argues its verdict: a rationale rides with every assessment`
    );
  }
}

// --- The counters stand ready to issue (no requirement) ----------------------------

if (loaded.ok) {
  for (const code of Object.keys(ENTITY_TYPES)) {
    const issued = addEntity(loaded.model, code);
    ok(
      !EXAMPLE_PROJECT.entities.some((entity) => entity.id === issued.id),
      `a new ${code} takes a fresh identifier, colliding with nothing in the file`
    );
  }
}

// --- The load flow: the third way in (no requirement) ------------------------------

{
  const store = createStore({ storage: fakeStorage() });
  const flows = createFlows({
    store,
    overlay: {},
    dialogs: {
      confirm() {
        throw new Error('a dialog was asked');
      },
      toast() {},
    },
    editor: stubEditor(),
    fileInput: null,
  });
  equal(store.hasProject(), false, 'the landing has no project');
  await flows.loadExample();
  equal(store.hasProject(), true, 'loading the example is one action from the landing, no question asked');
  equal(store.model().name, 'Example project', 'and what is open is the example');
  equal(store.dirty(), false, 'freshly loaded, nothing is unsaved');
}

{
  const store = createStore({ storage: fakeStorage() });
  const answers = [];
  const flows = createFlows({
    store,
    overlay: {},
    dialogs: {
      confirm(question) {
        answers.push(question.title);
        return Promise.resolve(false);
      },
      toast() {},
    },
    editor: stubEditor(),
    fileInput: null,
  });
  await flows.loadExample();
  store.commit((model) => addEntity(model, 'ELM'));
  await flows.loadExample();
  deepEqual(answers, ['Replace the project?'], 'over unsaved work the question comes first');
  equal(store.model().nodes.size, 108, 'and declining it leaves the project untouched');
}

// --- V-TST-031 The example is complete against the metamodel (F-MOD-001, F-MOD-002, F-MOD-003, N-SEC-005) ---

{
  const used = new Set(EXAMPLE_PROJECT.entities.map((entity) => entity.type));
  deepEqual(Object.keys(ENTITY_TYPES).filter((code) => !used.has(code)), [], 'every entity type of the metamodel appears in the example');
  const related = new Set(EXAMPLE_PROJECT.relationships.map((relationship) => relationship.type));
  deepEqual(Object.keys(RELATIONSHIP_TYPES).filter((type) => !related.has(type)), [], 'and every relationship type is used');
  const empty = [];
  const hidden = [];
  const shown = (group, values) => !group.when || (values[group.when.key] ?? '') === group.when.value;
  for (const code of Object.keys(ENTITY_TYPES)) {
    const entities = EXAMPLE_PROJECT.entities.filter((entity) => entity.type === code);
    const filled = (key) => entities.some((entity) => (entity.attributes[key] ?? '') !== '');
    const slotOf = new Map(groupsOf(code).filter((group) => group.when).flatMap((group) => group.attributes.map((definition) => [definition.key, `${group.name}/${group.when.key}`])));
    const slotFilled = (key) => [...slotOf].some(([other, slot]) => slot === slotOf.get(key) && filled(other));
    for (const definition of attributesFor(code)) {
      if (definition.kind === 'computed' || definition.digest) continue;
      if (!(slotOf.has(definition.key) ? slotFilled(definition.key) : filled(definition.key))) empty.push(`${code}.${definition.key}`);
    }
    for (const entity of entities) {
      const values = { ...EXAMPLE_PROJECT.attributes, ...entity.attributes };
      for (const group of groupsOf(code)) {
        if (shown(group, values)) continue;
        for (const definition of group.attributes) if ((entity.attributes[definition.key] ?? '') !== '') hidden.push(`${entity.id}.${definition.key}`);
      }
    }
  }
  deepEqual(empty, [], 'every attribute of every type holds a value somewhere, a slot shown by a choice counting through whichever of its variants is filled, a diagram being an illustration the example need not carry on every type');
  deepEqual(hidden, [], 'and no entity holds a value under a choice it has not made, since a save would ask to clear it');
  const refused = EXAMPLE_PROJECT.entities.filter((entity) => entity.attributes.drawing).map((entity) => [entity.id, checkDrawing(entity.attributes.drawing).ok && embeddedModel(entity.attributes.drawing) !== null]).filter(([, fine]) => !fine);
  deepEqual(refused, [], 'and every drawing passes the check and carries the editor\'s model, so each is shown and can be edited again');
  deepEqual(EXAMPLE_PROJECT.entities.filter((entity) => !entity.attributes.drawing).map((entity) => entity.id), [], 'and every entity carries a diagram, a placeholder where nothing is drawn yet, so the Diagram tab of every type is exercised');
  deepEqual(attributesFor('PROJECT').filter((definition) => (EXAMPLE_PROJECT.attributes[definition.key] ?? '') === '').map((definition) => definition.key), [], "and the project's own attributes are filled");
}

summary('test-example');
