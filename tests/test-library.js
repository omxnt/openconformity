/**
 * The library function's pure part: the rows the library shows under an
 * expansion and a filter, its catalogues at the root, the checked state
 * of a row over the picks, what an import copies, and the copy into a
 * project where the user stands. Run from this directory.
 */

import './shim.js';
import { libraryRows, checkState, togglePick, importPlan, importInto, isCatalogue, fileAsCatalogue } from '../app/modules/library.js';
import { EXAMPLE_PROJECT } from '../app/modules/example.js';
import { ACTS, addressOf } from '../app/library/index.js';
import { LIBRARY } from '../app/library/data.js';
import { loadProject } from '../app/modules/files.js';
import { createModel, addEntity, addFolder, relate, nodeOf, childrenOf, filedBeneath } from '../app/modules/model.js';
import { ok, equal, deepEqual, summary } from './harness.js';

// --- V-TST-069 The catalogues the software ships (F-PER-002, F-PER-012) ------

const library = loadProject(LIBRARY);
ok(library.ok, 'the library the software ships passes the gates a project file passes');
const catalogues = childrenOf(library.model, null);
deepEqual(catalogues.map((held) => held.name), ['Project structure', 'European legislation', 'System phases', 'Single hazards'], 'and offers four catalogues, its root folders in their order');
ok(catalogues.every(isCatalogue) && !isCatalogue(childrenOf(library.model, catalogues[1].id)[0]), 'a catalogue is a folder at the root, and nothing beneath one is');
const LEGISLATION = catalogues[1].id;
/** The entity of the legislation catalogue carrying a reference, found as the specification writes it. */
const byRef = (reference) => [...library.model.nodes.values()].find((node) => node.kind === 'entity' && node.attributes.reference === reference);
const MR = byRef('Regulation (EU) 2023/1230').id;
const ANNEX = byRef('Annex III').id;
const PART_A = byRef('Annex III, Part A').id;
const PART_B = byRef('Annex III, Part B').id;
const POINT_1 = byRef('Annex III, chapter 1').id;
const HEADING = byRef('Annex III, section 1.1').id;
const CLAUSE = byRef('Annex III, section 1.1.1').id;
const NEXT_CLAUSE = byRef('Annex III, section 1.1.2').id;
const EMERGENCY = byRef('Annex III, section 1.2.4.3').id;
const acts = [...library.model.nodes.values()].filter((node) => node.kind === 'entity' && node.type === 'LEG');
equal(acts.length, 5, 'five acts stand in the legislation catalogue');
ok(acts.every((act) => act.parent === LEGISLATION), 'each directly in the legislation catalogue');
ok([...library.model.relationships.values()].every((held) => held.type === 'leg-contains-esr' && nodeOf(library.model, held.source)?.type === 'LEG' && nodeOf(library.model, held.target)), 'and every relationship is an act owning one of its requirements');
equal([...library.model.relationships.values()].filter((held) => held.source === MR).length, 213, 'the Machinery Regulation owning 213');

// --- V-TST-180 The checklist of single hazards (C-PRJ-005, F-MOD-010, F-PER-012) ---

{
  const HAZARDS = catalogues[3].id;
  const nodes = [...library.model.nodes.values()].filter((node) => node.parent === HAZARDS || nodeOf(library.model, node.parent)?.parent === HAZARDS);
  ok(nodes.every((node) => node.kind === 'entity' && node.type === 'HAZ'), 'the catalogue holds Single Hazards and nothing else');
  const groups = nodes.filter((node) => node.parent === HAZARDS);
  equal(groups.length, 16, 'sixteen groups stand at its root, as the checklist groups its items');
  deepEqual(groups.map((group) => group.attributes.reference), Array.from({ length: 16 }, (_, i) => String(i + 1)), 'numbered as the checklist numbers them');
  const items = nodes.filter((node) => node.parent !== HAZARDS);
  equal(items.length, 200, 'two hundred hazards stand under them');
  ok(items.every((item) => item.attributes.reference.startsWith(`${nodeOf(library.model, item.parent).attributes.reference}.`)), 'each numbered under its group');
  ok(nodes.every((node) => Object.keys(node.attributes).sort().join() === 'reference,title' && node.attributes.title !== ''), 'each carrying its number and its title as the checklist writes them, and nothing else');
  ok(![...library.model.relationships.values()].some((held) => nodes.some((node) => node.id === held.source || node.id === held.target)), 'and no relationship, since a checklist states no structure');
  const target = createModel();
  const picks = new Set();
  togglePick(library.model, picks, HAZARDS);
  equal(picks.size, 216, 'checking the catalogue picks every group and hazard in it, not the catalogue itself');
  equal(checkState(library.model, picks, HAZARDS), 'checked', 'and the catalogue then stands checked');
  const landed = importInto(target, library.model, picks);
  equal(landed.ok, true, 'the whole catalogue imports into a new project');
  equal(target.nodes.size, 216, 'every hazard landing');
  equal(childrenOf(target, null).length, 16, 'the groups at the root and the hazards under them');
}

// --- The rows (no requirement) -----------------------------------------------------------

{
  deepEqual(libraryRows(library.model).map(({ node, depth, hasChildren, expanded }) => [node.name, depth, hasChildren, expanded]), catalogues.map((held) => [held.name, 0, true, false]), 'the tree is the catalogues at its root, each closed until opened');
  deepEqual(libraryRows(library.model, '', new Set([LEGISLATION])).slice(2, 7).map(({ node, depth, hasChildren, expanded }) => [node.type, depth, hasChildren, expanded]), acts.map(() => ['LEG', 1, true, false]), 'an opened catalogue shows the acts, closed, each a row with a chevron');
  const under = (rows, root) => { const at = rows.findIndex(({ node }) => node.id === root); const kept = [rows[at]]; for (const row of rows.slice(at + 1)) { if (row.depth <= rows[at].depth) break; kept.push(row); } return kept.map(({ node }) => node.id); };
  deepEqual(under(libraryRows(library.model, '', new Set([LEGISLATION, MR])), MR), [MR, ANNEX], 'an expanded act shows its annex');
  deepEqual(under(libraryRows(library.model, '', new Set([LEGISLATION, MR, ANNEX])), MR), [MR, ANNEX, PART_A, PART_B], 'and an expanded annex its parts');
  const chain = [];
  for (let held = nodeOf(library.model, EMERGENCY); held; held = nodeOf(library.model, held.parent)) chain.unshift(held.id);
  deepEqual(libraryRows(library.model, 'Annex III, section 1.2.4.3').map(({ node }) => node.id), [...chain, ...filedBeneath(library.model, EMERGENCY).map((node) => node.id)], 'a filter keeps the matching clause with everything above it, opened, and everything beneath it');
  deepEqual(libraryRows(library.model, 'nothing here'), [], 'or nothing');

  const shelves = createModel();
  const hazards = addFolder(shelves, 'Hazards').folder;
  const shelf = addFolder(shelves, 'Mechanical', { parent: hazards.id }).folder;
  addEntity(shelves, 'HAZ', { parent: shelf.id, attributes: { title: 'Crushing' } });
  addEntity(shelves, 'HAZ', { parent: hazards.id, attributes: { title: 'Shearing' } });
  deepEqual(libraryRows(shelves, '', new Set([hazards.id])).map(({ node }) => node.id), [hazards.id, shelf.id, 'HAZ-002'], 'a folder is a row like any other');
  deepEqual(libraryRows(shelves, 'mech').map(({ node }) => node.id), [hazards.id, shelf.id, 'HAZ-001'], 'and matches by its name, keeping what it holds');
}

// --- V-TST-070 The picks (F-MOD-010) -----------------------------------------

{
  const picks = new Set();
  equal(checkState(library.model, picks, MR), 'none', 'nothing picked, nothing checked');
  togglePick(library.model, picks, CLAUSE);
  deepEqual([...picks], [CLAUSE], 'checking a clause picks it');
  equal(checkState(library.model, picks, HEADING), 'mixed', 'and its heading stands partly checked');
  equal(checkState(library.model, picks, MR), 'mixed', 'as does the act');
  deepEqual(importPlan(library.model, picks).map((node) => node.id), [CLAUSE], 'and the partly checked headings above it travel nowhere');
  togglePick(library.model, picks, HEADING);
  equal(checkState(library.model, picks, HEADING), 'checked', 'checking a partly checked heading picks all of it');
  equal(picks.size, 1 + childrenOf(library.model, HEADING).length, 'the heading and every clause beneath it');
  togglePick(library.model, picks, CLAUSE);
  equal(checkState(library.model, picks, HEADING), 'checked', 'unchecking one clause leaves the heading checked, since the heading itself still travels');
  ok(picks.has(HEADING), 'and it is still picked');
  togglePick(library.model, picks, HEADING);
  equal(picks.size, 0, 'so clicking it unpicks it and everything beneath');
  togglePick(library.model, picks, CLAUSE);
  equal(checkState(library.model, picks, HEADING), 'mixed', 'a heading not picked over a picked clause shows the dash');
  togglePick(library.model, picks, HEADING);
  equal(checkState(library.model, picks, HEADING), 'checked', 'and clicking the dash picks it with everything beneath');
  togglePick(library.model, picks, HEADING);
  equal(picks.size, 0, 'and the check unpicks all');
  togglePick(library.model, picks, MR);
  equal(picks.size, 214, 'checking the act picks it and all 213 requirements');
  picks.clear();

  togglePick(library.model, picks, PART_B, true);
  deepEqual([...picks], [PART_B], 'Alt picks a part without what is beneath it');
  equal(checkState(library.model, picks, PART_B), 'checked', 'and it shows checked, since it travels');
  equal(checkState(library.model, picks, POINT_1), 'none', 'while what is beneath it shows nothing');
  deepEqual(importPlan(library.model, picks).map((node) => node.id), [PART_B], 'and it travels by itself');
  togglePick(library.model, picks, PART_B, true);
  equal(picks.size, 0, 'Alt again unpicks it by itself');
  togglePick(library.model, picks, HEADING);
  togglePick(library.model, picks, HEADING, true);
  equal(picks.size, childrenOf(library.model, HEADING).length, 'Alt on a checked heading drops the heading and keeps its clauses');

  const shelves = createModel();
  const shelf = addFolder(shelves, 'Mechanical', { parent: addFolder(shelves, 'Hazards').folder.id }).folder;
  addEntity(shelves, 'HAZ', { parent: shelf.id });
  addEntity(shelves, 'HAZ', { parent: shelf.id });
  const held = new Set();
  togglePick(shelves, held, shelf.id);
  deepEqual([...held], [shelf.id, 'HAZ-001', 'HAZ-002'], 'checking a folder picks it and what it holds');
  equal(checkState(shelves, held, 'F-1'), 'checked', 'and the catalogue above it, holding nothing else, shows checked');
  equal(checkState(shelves, held, shelf.id), 'checked', 'and it shows checked');
  togglePick(shelves, held, 'HAZ-002');
  equal(checkState(shelves, held, shelf.id), 'mixed', 'unchecking one inside leaves the folder partly checked');
  togglePick(shelves, held, shelf.id);
  equal(held.size, 3, 'and clicking the dash picks the folder with everything in it');
  togglePick(shelves, held, shelf.id);
  equal(held.size, 0, 'and the check unpicks all');
  togglePick(shelves, held, shelf.id, true);
  equal(held.size, 0, 'Alt does nothing on a folder');
  equal(checkState(createModel(), held, 'F-9'), 'none', 'a row that is not there is none');
}

// --- V-TST-071 The plan and the copy (F-MOD-010) -----------------------------

{
  deepEqual(importPlan(library.model, new Set([NEXT_CLAUSE, HEADING, CLAUSE])).map((node) => node.id), [HEADING, CLAUSE, NEXT_CLAUSE], 'the plan is the picks in filing order, whatever the order picked');
  deepEqual(importPlan(library.model, new Set([CLAUSE])).map((node) => node.id), [CLAUSE], 'a picked clause brings nothing above it');

  const project = createModel();
  const folder = addFolder(project, 'Legislation').folder;
  const outcome = importInto(project, library.model, new Set([MR, ANNEX, PART_A]), folder.id);
  ok(outcome.ok, 'a copy into a folder succeeds');
  deepEqual(outcome.added, ['LEG-001', 'ESR-001', 'ESR-002'], "the act, its annex and a part, with the project's own identifiers");
  equal(outcome.related, 2, 'and the two relationships from the act to them');
  equal(nodeOf(project, 'LEG-001').parent, folder.id, 'the act lands in the folder');
  equal(nodeOf(project, 'ESR-001').parent, 'LEG-001', 'the annex beneath the copy of the act');
  equal(nodeOf(project, 'ESR-002').parent, 'ESR-001', 'and the part beneath the copy of the annex');
  equal(nodeOf(project, 'ESR-002').attributes.reference, 'Annex III, Part A', 'with their attributes');
  ok([...project.relationships.values()].some((held) => held.type === 'leg-contains-esr' && held.source === 'LEG-001' && held.target === 'ESR-002'), 'the copy of the act owns the copy of the part');

  const again = importInto(project, library.model, new Set([PART_B]), 'LEG-001');
  ok(again.ok && again.added.length === 1 && again.related === 0, 'a part picked under an unchecked heading lands where the user stands, with no relationship to bring');
  equal(nodeOf(project, again.added[0]).parent, 'LEG-001', "under the project's act, since that is what was selected");

  const chained = createModel();
  const chain = new Set();
  for (let held = nodeOf(library.model, CLAUSE); held && held.kind === 'entity'; held = nodeOf(library.model, held.parent)) chain.add(held.id);
  const withHeadings = importInto(chained, library.model, chain, null);
  equal(withHeadings.added.length, 6, 'checking a clause and every heading above it brings the chain, the act, the annex, the part and three headings');
  const clause = [...chained.nodes.values()].find((node) => node.attributes?.reference === 'Annex III, section 1.1.1');
  equal(nodeOf(chained, clause.parent).attributes.reference, 'Annex III, section 1.1', 'and the clause lands under its heading as the catalogue files it');
  equal(nodeOf(chained, withHeadings.added[0]).parent, null, 'the act at the root');
  equal(withHeadings.related, 5, 'the act owning each copied requirement');

  const twice = importInto(project, library.model, new Set([MR]), null);
  ok(twice.ok, 'the same act again is copied again');
  equal(project.nodes.size, 6, 'nothing is recognised as already there');
  equal(nodeOf(project, twice.added[0]).parent, null, 'and with no selection it lands at the root');
}

{
  const catalogue = createModel();
  const shelf = addFolder(catalogue, 'Elements', { parent: addFolder(catalogue, 'System').folder.id }).folder;
  addEntity(catalogue, 'ELM', { parent: shelf.id, attributes: { title: 'Press' } });
  addEntity(catalogue, 'ELM', { parent: 'ELM-001', attributes: { title: 'Ram' } });
  addEntity(catalogue, 'ELM', { parent: 'ELM-002', attributes: { title: 'Guard' } });
  addEntity(catalogue, 'HAZ', { attributes: { title: 'Crushing' } });
  relate(catalogue, 'elm-decomposes-into-elm', 'ELM-001', 'ELM-002');
  relate(catalogue, 'elm-exhibits-haz', 'ELM-001', 'HAZ-001');

  const project = createModel();
  const outcome = importInto(project, catalogue, new Set(['ELM-001', 'ELM-003']), null);
  ok(outcome.ok, 'a pick with an unpicked entity between succeeds');
  deepEqual(outcome.added, ['ELM-001', 'ELM-002'], 'the two picked elements, the one between and the shelf never');
  equal(nodeOf(project, 'ELM-002').parent, 'ELM-001', 'the lower lands under the copy of the nearest picked entity above it');
  equal(outcome.related, 0, 'the relationships to what was not picked stay behind');
  equal(nodeOf(project, 'ELM-002').attributes.title, 'Guard', 'and it is the guard');

  const shelved = createModel();
  const withShelf = importInto(shelved, catalogue, new Set([shelf.id, 'ELM-001']), null);
  deepEqual(withShelf.added, ['F-1', 'ELM-001'], 'a picked folder travels as a folder, before what it holds');
  equal(nodeOf(shelved, 'F-1').name, 'Elements', 'with its name, the catalogue above it never travelling');
  equal(nodeOf(shelved, 'ELM-001').parent, 'F-1', 'and the element lands in its copy');
}

// --- V-TST-072 A project structure, folders alone (F-MOD-010) ----------------

{
  const structure = createModel();
  const top = addFolder(structure, 'Project structure').folder;
  const first = addFolder(structure, '1. Legislation and standards', { parent: top.id }).folder;
  addFolder(structure, '1.1. European legislation', { parent: first.id });
  addFolder(structure, '2. System and hazards', { parent: top.id });
  const picks = new Set();
  togglePick(structure, picks, top.id);
  equal(picks.size, 3, 'checking the catalogue picks every folder in it and not the catalogue');
  deepEqual(importPlan(structure, picks).map((node) => node.name), ['1. Legislation and standards', '1.1. European legislation', '2. System and hazards'], 'and the plan is the folders in filing order');

  const project = createModel();
  const outcome = importInto(project, structure, picks, null);
  ok(outcome.ok, 'folders alone import');
  equal(outcome.added.length, 3, 'all three');
  equal(outcome.related, 0, 'with nothing to relate');
  const copies = outcome.added.map((id) => nodeOf(project, id));
  deepEqual(copies.map((node) => [node.kind, node.name]), [['folder', '1. Legislation and standards'], ['folder', '1.1. European legislation'], ['folder', '2. System and hazards']], 'as folders with their names');
  equal(copies[0].parent, null, 'the top ones at the target');
  equal(copies[1].parent, copies[0].id, 'nested as the catalogue nests them');
  equal(copies[2].parent, null, 'and beside each other where they stood beside');

  const bare = createModel();
  const alone = importInto(bare, structure, new Set([first.id]), null);
  equal(alone.added.length, 1, 'a folder picked by itself imports as an empty folder');
  deepEqual([nodeOf(bare, alone.added[0]).name, childrenOf(bare, alone.added[0]).length], ['1. Legislation and standards', 0], 'with its name and nothing in it');
}

// --- V-TST-207 A check under a filter picks what the filter shows (F-MOD-010) ---

{
  const POINT = byRef('Annex III, section 1.3.7').id;
  const rows = libraryRows(library.model, '1.3.7');
  const shown = new Set(rows.map(({ node }) => node.id));
  const chain = [];
  for (let held = nodeOf(library.model, POINT); held && !isCatalogue(held); held = nodeOf(library.model, held.parent)) chain.unshift(held.id);
  ok(chain[0] === MR && chain.at(-1) === POINT && chain.every((id) => shown.has(id)), 'the filter shows the act, the path down to the point, and the point');
  const picks = new Set();
  togglePick(library.model, picks, MR, false, shown);
  deepEqual(importPlan(library.model, picks).map((node) => node.id), chain, 'checking the act under the filter picks what is shown and nothing hidden');
  equal(checkState(library.model, picks, MR, shown), 'checked', 'the act stands checked while the filter shows only that');
  equal(checkState(library.model, picks, MR), 'checked', 'and checked once the filter is cleared too, since the act itself is picked and travels');
  equal(checkState(library.model, picks, LEGISLATION), 'mixed', 'while the catalogue above it stands partly checked, most of the act not being picked');
  togglePick(library.model, picks, MR, false, shown);
  equal(picks.size, 0, 'checking it again under the filter unpicks the same');
  togglePick(library.model, picks, MR);
  equal(picks.size, 214, 'and with no filter the act picks everything in it, as before');
}

// --- V-TST-205 Picks across the catalogues (F-MOD-010, F-PER-012) --------------

{
  const PHASES = catalogues[2].id;
  const phase = childrenOf(library.model, PHASES)[0].id;
  const picks = new Set();
  togglePick(library.model, picks, MR, true);
  togglePick(library.model, picks, phase);
  deepEqual(importPlan(library.model, picks).map((node) => node.id), [MR, phase], "an act and a phase picked in two catalogues make one plan, in the library's order");
  equal(checkState(library.model, picks, LEGISLATION), 'mixed', 'the legislation catalogue stands partly checked');
  equal(checkState(library.model, picks, PHASES), 'mixed', 'and so does the phases catalogue');
  const project = createModel();
  const outcome = importInto(project, library.model, picks, null);
  deepEqual(outcome.added.map((id) => nodeOf(project, id).type), ['LEG', 'PHS'], 'one import lands both');
  equal(outcome.related, 0, 'and nothing relates an act to a phase');
  picks.clear();
  for (const held of childrenOf(library.model, PHASES)) togglePick(library.model, picks, held.id);
  equal(checkState(library.model, picks, PHASES), 'checked', 'every phase picked one by one shows the catalogue checked');
  togglePick(library.model, picks, PHASES);
  equal(picks.size, 0, 'and unchecking the catalogue then clears them all');
}

// --- V-TST-178 The acts the library ships, as About names them (C-PRJ-005, F-PER-012) ---

{
  const filed = LIBRARY.entities.filter((entity) => entity.type === 'LEG');
  equal(ACTS.length, filed.length, `every act in the library is listed (${ACTS.length})`);
  ok(ACTS.length >= 5, 'five at least, the Machinery Regulation among its neighbours');
  deepEqual(ACTS.map((act) => act.reference), filed.sort((a, b) => a.order - b.order).map((entity) => entity.attributes.reference), 'in the filed order, by the reference the library writes');
  deepEqual(ACTS.map((act) => act.title), filed.map((entity) => entity.attributes.title), 'with the title the library writes');
  ok(ACTS.every((act) => /^https:\/\/eur-lex\.europa\.eu\/eli\/(reg|dir)\/\d{4}\/\d+\/oj$/.test(act.address)), 'each at its permanent address on EUR-Lex');
  const machinery = ACTS.find((act) => act.reference === 'Regulation (EU) 2023/1230');
  deepEqual(machinery, { reference: 'Regulation (EU) 2023/1230', title: 'Machinery Regulation (MR)', address: 'https://eur-lex.europa.eu/eli/reg/2023/1230/oj' }, 'the Machinery Regulation reads like the others');
  equal(addressOf('Directive 2011/65/EU'), 'https://eur-lex.europa.eu/eli/dir/2011/65/oj', 'a directive resolves to its identifier');
  equal(addressOf('Regulation (EC) No 765/2008'), null, 'a reference in neither form gives no address, so the library\'s own link stands in');
}

// --- V-TST-215 A project file as the library's source (F-PER-013, F-MOD-010) ---

{
  const picked = loadProject(EXAMPLE_PROJECT);
  ok(picked.ok, 'a file picked as the source passes the gates a project passes');
  const before = picked.model.nodes.size;
  const roots = childrenOf(picked.model, null).map((node) => node.id);
  ok(fileAsCatalogue(picked.model, 'My standard').ok, 'and stands as one catalogue');
  const catalogues = childrenOf(picked.model, null);
  deepEqual(catalogues.map((node) => [node.kind, node.name, isCatalogue(node)]), [['folder', 'My standard', true]], 'named for the file');
  deepEqual(childrenOf(picked.model, catalogues[0].id).map((node) => node.id), roots, "holding what the file had at its root, folders and entities alike, in the file's order");
  equal(picked.model.nodes.size, before + 1, 'and nothing else added');
  const rows = libraryRows(picked.model, '', new Set([catalogues[0].id]));
  equal(rows[0].node.id, catalogues[0].id, 'the pane opens on the catalogue row');
  equal(rows.filter((row) => row.depth === 1).length, roots.length, "with the file's root beneath it");

  const picks = new Set();
  togglePick(picked.model, picks, catalogues[0].id);
  equal(picks.size, before, 'checking the catalogue picks everything in the file');
  equal(importPlan(picked.model, picks).length, before, 'and the catalogue itself never travels');

  const project = createModel();
  const one = new Set(['ELM-001', 'ELM-002', 'HAZ-001']);
  const outcome = importInto(project, picked.model, one, null);
  ok(outcome.ok && outcome.added.length === 3, 'picks from the file land as copies');
  equal(nodeOf(project, outcome.added[1]).parent, outcome.added[0], 'with their filing among themselves');
  ok(outcome.related >= 1, 'and the relationships among them');

  const empty = createModel();
  const framed = fileAsCatalogue(empty, '');
  ok(framed.ok && childrenOf(empty, null)[0].name === 'Untitled' && framed.id === childrenOf(empty, null)[0].id, 'a project with no name stands as Untitled, the row given back');
}

summary('test-library');
