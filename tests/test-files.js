/**
 * Exercises the file layer: serialisation to the schema's shape with dense
 * per-parent orders, byte-stable round-trips, verbatim attribute carriage,
 * counters carried as recorded, and the gates in their ruled order. Run
 * from this directory.
 */

import { SCHEMA_VERSION, REVISION_KEYS_V1, toFileObject, serialise, openProject, loadProject, filenameFor } from '../app/modules/files.js';
import { createModel, addEntity, addFolder, updateEntity, relate, file, nodeOf, childrenOf, setProjectAttribute } from '../app/modules/model.js';
import { tableRows } from '../app/modules/fields.js';
import { ok, equal, deepEqual, summary } from './harness.js';

/** The identifiers of a parent's children, in sibling order. */
function childIds(model, parentId) {
  return childrenOf(model, parentId).map((node) => node.id);
}

// --- V-TST-032 Loading the valid fixture (F-PER-001, F-PER-010) --------------

const fixtureText = readFile('fixtures/valid.json');
const opened = openProject(fixtureText);
equal(opened.ok, true, 'the valid fixture opens');
deepEqual(opened.notices, [], 'with no migration notices while the chain is empty');

{
  const model = opened.model;
  equal(model.name, 'Fixture project', 'the name is carried');
  equal(model.nodes.size, 8, 'every folder and entity is placed');
  deepEqual(childIds(model, null), ['F-1', 'LEG-001', 'F-2'], 'root siblings sort by their order integers, both kinds in one order');
  deepEqual(childIds(model, 'ELM-001'), ['ELM-003', 'ELM-002'], 'sibling order follows the integers, not the array');
  deepEqual(nodeOf(model, 'ELM-003').attributes, { legacy: 'kept as written' }, 'an unpresented key is carried verbatim');
  deepEqual(nodeOf(model, 'ELM-002').attributes, {}, 'no keys are seeded on load, and no default titles');
  equal(model.counters.ESR, 3, 'the counters are carried as recorded, holes included');
  equal(model.counters.ELM, 4, 'not recomputed from the issued numbers');
  equal(model.relationships.size, 4, 'every relationship is replayed');
}

// --- V-TST-033 Round-trip stability (F-PER-001, F-PER-003) -------------------

{
  const second = serialise(opened.model);
  const reopened = openProject(second);
  equal(reopened.ok, true, 'what the software writes, the software opens');
  equal(serialise(reopened.model), second, 'a round-trip is byte-stable');
  ok(second.endsWith('}\n'), 'the file ends with a newline');

  const written = JSON.parse(second);
  deepEqual(
    Object.keys(written),
    ['format', 'schemaVersion', 'name', 'counters', 'folders', 'entities', 'relationships'],
    'the file holds the schema keys in the schema order'
  );
  equal(written.format, 'openconformity-project', 'the format is recorded');
  equal(written.schemaVersion, SCHEMA_VERSION, 'the current schema version is recorded');
  deepEqual(Object.keys(written.counters).length, 19, 'every counter is written');

  deepEqual(written.folders.map((folder) => [folder.id, folder.order]), [['F-1', 0], ['F-2', 2]], 'folder orders are rewritten dense per parent');
  deepEqual(
    written.entities.map((entity) => [entity.id, entity.order]),
    [['ELM-001', 0], ['ELM-003', 0], ['ELM-002', 1], ['LEG-001', 1], ['ESR-002', 0], ['HAZ-001', 0]],
    'entity orders are rewritten dense per parent, in filing-tree order'
  );
  deepEqual(written.entities[1].attributes, { legacy: 'kept as written' }, 'an unpresented key is written back unchanged');
}

// --- V-TST-034 Round-trip from a built model (F-PER-001) ---------------------

{
  const model = createModel();
  addFolder(model, 'Zone');
  addEntity(model, 'ELM', { parent: 'F-1' });
  addEntity(model, 'HAZ');
  updateEntity(model, 'ELM-001', { title: 'Assembly', description: 'Two lines.\nOf text.' });
  relate(model, 'elm-exhibits-haz', 'ELM-001', 'HAZ-001');
  file(model, 'HAZ-001', 'F-1');

  const text = serialise(model);
  const reopened = openProject(text);
  equal(reopened.ok, true, 'a built model opens from its own file');
  equal(serialise(reopened.model), text, 'and round-trips byte-stable');
  deepEqual(childIds(reopened.model, 'F-1'), childIds(model, 'F-1'), 'sibling order survives the trip');
  deepEqual(nodeOf(reopened.model, 'ELM-001').attributes, nodeOf(model, 'ELM-001').attributes, 'attribute values survive, line breaks included');
  deepEqual(reopened.model.counters, { ...model.counters }, 'the counters survive');
}

// --- V-TST-035 The gates, in order (F-PER-004, F-PER-005, F-PER-006) ---------

{
  const newer = openProject(readFile('fixtures/newer-version.json'));
  equal(newer.ok, false, 'a newer file is refused');
  equal(newer.code, 'newer', 'as newer, although it is also invalid under the current schema');
  ok(newer.statement.includes('newer version'), 'stating it was written by a newer version');

  const invalid = openProject(readFile('fixtures/duplicate-id.json'));
  equal(invalid.ok, false, 'an invalid file is refused');
  equal(invalid.code, 'invalid', 'as invalid');
  ok(invalid.statement.includes('not a valid project file'), 'stating it is not a valid project file');
  ok(Array.isArray(invalid.problems) && invalid.problems.length > 0, 'carrying what the validator found');

  equal(openProject('nonsense{').code, 'invalid', 'text that is not JSON is invalid');
  equal(openProject('"a string"').code, 'invalid', 'JSON that is not an object is invalid');
  equal(openProject('[]').code, 'invalid', 'an array is invalid');
  equal(openProject('{"format":"something-else","schemaVersion":1}').code, 'invalid', 'another format is invalid');
  equal(loadProject({ format: 'openconformity-project' }).code, 'invalid', 'a missing version is invalid');
  equal(loadProject({ format: 'openconformity-project', schemaVersion: '2' }).code, 'invalid', 'a version held as text is invalid, not newer');
  equal(loadProject({ format: 'openconformity-project', schemaVersion: 0 }).code, 'invalid', 'version 0 has no transcription');
  equal(loadProject({ format: 'openconformity-project', schemaVersion: 999 }).code, 'newer', 'any later version refuses as newer');
}

// --- V-TST-036 A file too deep is refused, and an error on opening is a refusal (F-PER-006, N-SEC-009) ---

{
  const base = JSON.parse(fixtureText);
  const chain = (levels) => {
    const folders = [];
    for (let i = 0; i < levels; i += 1) folders.push({ id: `F-${i + 100}`, name: 'Level', parent: i === 0 ? null : `F-${i + 99}`, order: 9 });
    return { ...base, folders: [...base.folders, ...folders], counters: { ...base.counters, F: levels + 100 } };
  };
  const started = Date.now();
  const deep = loadProject(chain(50000));
  const took = Date.now() - started;
  equal(deep.code, 'invalid', 'a file fifty thousand levels deep is refused as invalid');
  deepEqual(deep.problems, ['F-1100 is filed deeper than 1,000 levels.'], 'naming the first node past the limit, once');
  ok(took < 2000, `in ${took} ms, the checks walking each node once`);
  equal(loadProject(chain(1000)).ok, true, 'a file a thousand levels deep opens');
  const hostile = { format: 'openconformity-project', get schemaVersion() { throw new Error('unreadable'); } };
  let thrown = null;
  let refused;
  try {
    refused = loadProject(hostile);
  } catch (error) {
    thrown = error;
  }
  equal(thrown, null, 'an error while opening escapes nothing');
  deepEqual([refused.code, refused.statement, refused.problems], ['invalid', 'The file is not a valid project file.', ['The file could not be read: unreadable']], 'it is the refusal, naming the error');
  const proto = JSON.parse('{"__proto__": {"polluted": true}}');
  const polluting = { ...base, entities: base.entities.map((entity, index) => (index === 0 ? { ...entity, attributes: proto } : entity)) };
  const held = loadProject(polluting);
  ok(held.ok === true || held.code === 'invalid', 'a prototype key in an attribute set opens or refuses');
  equal(({}).polluted, undefined, 'and pollutes nothing');
}

// --- V-TST-037 A wide project saves in one pass (F-PER-001, F-SES-002) -------

{
  const wide = createModel();
  const folder = addFolder(wide, 'Half').folder.id;
  for (let i = 0; i < 20000; i += 1) addEntity(wide, 'ELM', { parent: i % 2 === 0 ? null : folder, attributes: { title: `Element ${i}` } });
  const started = Date.now();
  const text = serialise(wide);
  const took = Date.now() - started;
  ok(took < 500, `twenty thousand entities serialise in ${took} ms, each node visited once`);
  const back = openProject(text);
  equal(back.ok && serialise(back.model), text, 'and the text opens and serialises to the same bytes');
}

// --- The filename (no requirement) ------------------------------------------------

{
  equal(filenameFor(''), 'untitled.json', 'an unnamed project saves as untitled');
  equal(filenameFor('Mixer Line 2'), 'mixer-line-2.json', 'the name slugifies: lowercased, spaces to dashes');
  equal(filenameFor('  Blandare — Åsa/Örebro  '), 'blandare-asa-orebro.json', 'marks strip and runs of anything else become one dash');
  equal(filenameFor('$$$'), 'untitled.json', 'a name nothing survives of saves as untitled');
  equal(filenameFor('A --- B'), 'a-b.json', 'dashes never run');
  equal(filenameFor('café'), 'cafe.json', 'diacritics fold to their letters');
}

// --- V-TST-038 The blob path (F-SES-001) -------------------------------------

{
  const asBlobProject = loadProject(toFileObject(opened.model));
  equal(asBlobProject.ok, true, 'the file object passes the same loader the file text does');
  equal(serialise(asBlobProject.model), serialise(opened.model), 'and rebuilds the same model');
}

// --- V-TST-039 The project's attribute bag rides the file (F-PER-001) --------

{
  const model = createModel();
  ok(!Object.hasOwn(toFileObject(model), 'attributes'), 'an empty bag is not written');
  setProjectAttribute(model, 'description', 'A machine');
  const written = toFileObject(model);
  deepEqual(written.attributes, { description: 'A machine' }, 'a non-empty bag is written');
  deepEqual(
    Object.keys(written),
    ['format', 'schemaVersion', 'name', 'attributes', 'counters', 'folders', 'entities', 'relationships'],
    'in the schema\'s place, after the name'
  );
  const reopened = openProject(serialise(model));
  ok(reopened.ok, 'a file carrying the bag opens');
  deepEqual(reopened.model.attributes, { description: 'A machine' }, 'and the loader carries it verbatim');
  equal(serialise(reopened.model), serialise(model), 'byte-stable through the round trip');
}

// --- V-TST-190 A full file of each schema version stays as a fixture (F-PER-004, F-PER-007) ---

{
  for (const version of [1, 2]) {
    const held = JSON.parse(readFile(`fixtures/schema-${version}.json`));
    equal(held.schemaVersion, version, `the fixture is the example as saved at schema version ${version}, never edited`);
    const opened = openProject(JSON.stringify(held));
    ok(opened.ok, `and opens through every gate${opened.ok ? '' : `: ${opened.problems.join(' | ')}`}`);
    deepEqual([held.name, held.folders.length, held.entities.length, held.relationships.length], ['Example project', 16, 91, 166], 'holding the example project, its sixteen folders, ninety-one entities and one hundred and sixty-six relationships');
    equal(opened.model.nodes.size, 107, 'every folder and entity landing in the model');
  }
  const current = JSON.parse(readFile(`fixtures/schema-${SCHEMA_VERSION}.json`));
  equal(JSON.stringify(JSON.parse(serialise(openProject(JSON.stringify(current)).model))), JSON.stringify(current), 'and saving the current version again writes the same file, byte for byte in meaning');
}

// --- V-TST-213 Version 1 to 2, the revision fields into the revisions table (F-PER-004, F-PER-007, F-PER-009) ---

{
  const before = JSON.parse(readFile('fixtures/schema-1.json'));
  const after = JSON.parse(readFile('fixtures/schema-2.json'));
  const opened = loadProject(before);
  ok(opened.ok, 'a version 1 file opens');
  deepEqual(opened.notices.map((notice) => notice.split('  ')[0]), before.entities.filter((entity) => entity.type === 'REQ').map((entity) => entity.id), 'naming each system requirement typed by a category of the earlier build, the EARS pattern being the user\'s to choose, every other value placed');
  ok(opened.notices.every((notice) => /type (Function\/Performance|Fit\/Operational|Form|Quality|Compliance), a category of the earlier build/.test(notice)), 'each with the category it holds');
  deepEqual(loadProject({ ...before, entities: before.entities.filter((entity) => entity.type !== 'REQ'), relationships: [] }).notices, [], 'and silently with no such requirement');
  const written = toFileObject(opened.model);
  equal(written.schemaVersion, 2, 'and is written at version 2');
  deepEqual(REVISION_KEYS_V1.map((key) => written.attributes[key]), [undefined, undefined, undefined, undefined, undefined], 'the five revision keys gone');
  equal(written.attributes.revisions, [before.attributes.version, before.attributes.date, `"${before.attributes.author}\n${before.attributes.role}"`, before.attributes.changes].join('\t'), 'their values the first row of the revisions table, the author and the role one cell on two lines');
  const rest = (data) => ({ ...data, schemaVersion: 0, attributes: Object.fromEntries(Object.entries(data.attributes).filter(([key]) => ![...REVISION_KEYS_V1, 'revisions'].includes(key))) });
  deepEqual(rest(written), rest(before), 'and everything else carried as written');
  const example = JSON.parse(readFile('fixtures/schema-2.json'));
  const REVISIONS = { columns: ['revision', 'date', 'author', 'changes'].map((key) => ({ key })) };
  deepEqual({ ...rest(written), attributes: { ...rest(written).attributes, revisions: tableRows(REVISIONS, written.attributes.revisions)[0] } }, { ...rest(after), attributes: { ...rest(after).attributes, revisions: tableRows(REVISIONS, after.attributes.revisions)[0] } }, 'the version 2 fixture being the same example, its first revision the one migrated');
  ok(tableRows(REVISIONS, example.attributes.revisions).length === 2, 'the version 2 example carrying two revisions');

  const bare = loadProject({ ...before, attributes: { designation: 'X' } });
  deepEqual(toFileObject(bare.model).attributes, { designation: 'X' }, 'a version 1 file with none of the five filled gets no row');
  const partial = loadProject({ ...before, attributes: { author: 'A "quoted"\nname' } });
  equal(toFileObject(partial.model).attributes.revisions, '\t\t"A ""quoted""\nname"\t', 'one with some filled gets a row with the rest empty, a cell quoted where the table stores it so');
  const roled = loadProject({ ...before, attributes: { role: 'Reviewer' } });
  equal(toFileObject(roled.model).attributes.revisions, '\t\tReviewer\t', 'a role alone stands as the author cell');
  const none = loadProject({ format: before.format, schemaVersion: 1, name: '', counters: before.counters, folders: [], entities: [], relationships: [] });
  ok(none.ok, 'a version 1 file without attributes opens');
}

summary('test-files');
