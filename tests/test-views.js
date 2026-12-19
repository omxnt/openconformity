/**
 * The views as pure descriptions: the risk assessment built from the
 * example project, its sections, columns and cells; the rating columns
 * under a method; and the renderer's pure parts, the text of a cell,
 * the sort and the group edges. The pane itself is driven in the
 * browser. Run from this directory.
 */

import './shim.js';
import { buildRiskView, ratingColumns, ratingCells, RISK_VIEW } from '../app/modules/view-risk.js';
import { buildSafetyView, specifiedFields } from '../app/modules/view-safety.js';
import { buildModelView, listed } from '../app/modules/view-model.js';
import { typeColumns, sheetWidth } from '../app/modules/type-columns.js';
import { projectReads } from '../app/modules/fields.js';
import { ENTITY_TYPES, RELATIONSHIP_TYPES } from '../app/modules/metamodel.js';
import { ATTRIBUTES } from '../app/modules/attributes.js';
import { asColumn, columnText, cellText, exportText, viewSheets, savedPart, sortRows, groupEdges, savedLine, latestRevision } from '../app/modules/views.js';
import { VERSION } from '../app/modules/version.js';
import { VIEWS } from '../app/modules/view-registry.js';
import { EXAMPLE_PROJECT } from '../app/modules/example.js';
import { loadProject } from '../app/modules/files.js';
import { entityLabel } from '../app/modules/queries.js';
import { ok, equal, deepEqual, summary } from './harness.js';

/** The example with no method chosen and no scenario rated, the state these checks describe; the shipped example itself is rated by the risk matrix. */
function unrated() {
  const held = loadProject(EXAMPLE_PROJECT).model;
  held.attributes.estimationMethod = '';
  for (const node of held.nodes.values()) {
    if (node.kind !== 'entity' || node.type !== 'SCN') continue;
    for (const key of Object.keys(node.attributes)) if (/^(initial|residual)/.test(key)) delete node.attributes[key];
  }
  return held;
}
const model = unrated();
const labelOf = (id) => entityLabel(model.nodes.get(id));

// --- V-TST-158 The registry (F-VIE-001) --------------------------------------

deepEqual(VIEWS.map((view) => [view.id, view.name, typeof view.build]), [['risk', 'Risk assessment report', 'function'], ['safety', 'Safety function specification', 'function'], ['model', 'Project model workbook', 'function']], 'the risk assessment, then the safety function specification, each built by a function of the model');
equal(RISK_VIEW.build, buildRiskView, 'registered under its builder');

// --- V-TST-159 The risk assessment over the example (F-VIE-001, F-VIE-003) ---

/** The index of a column by its text and, where it has one, its group. */
const at = (columns, name, group = null) => columns.map(asColumn).findIndex((column) => column.text === name && (column.group ?? null) === group);

{
  const view = buildRiskView(model);
  equal(view.title, 'Risk assessment report', 'titled, which names the saved file');
  deepEqual([view.sections.map((section) => [section.name, section.tables[0].rows.length]), view.saves], [[['Project', 6], ['Revisions', 5], ['All scenarios (4)', 4], ['Installation (0)', 0], ['Operation (1)', 1], ['Maintenance (3)', 3], ['Dismantling (0)', 0]], 'whole'], 'the project, its revisions, every scenario on one tab and a tab per phase holding the scenarios its tasks give rise to, each counting its rows, saved whole from any tab');
  equal(view.sections[5].tables[0].rows.map((held) => held.id).join(' '), 'SCN-002 SCN-003 SCN-004', 'Maintenance holds the scenarios its tasks give rise to, in id order');
  deepEqual(view.sections.slice(0, 2), buildModelView(model).sections.slice(0, 2), 'the project and its revisions as the model workbook has them');
  ok(view.sections.every((section) => !('lead' in section)), 'and no text above a table, the tab naming what it holds');
  const columns = view.sections[2].tables[0].columns.map(asColumn);
  deepEqual(
    columns.map((column) => [column.text, column.group ?? null, column.band ?? null]),
    [
      ['Identifier', 'Accident scenario', null], ['Designation', 'Accident scenario', null], ['Title', 'Accident scenario', null], ['Hazardous event', 'Accident scenario', null], ['Potential consequence', 'Accident scenario', null],
      ['Single hazards', 'Hazardous situation', null], ['System actors', 'Hazardous situation', null], ['System tasks', 'Hazardous situation', null], ['System phases', 'Hazardous situation', null],
      ['Initial rating', 'Initial risk estimation', null],
      ['Protective measures', 'Risk reduction', null], ['Safety functions', 'Risk reduction', null], ['System requirements', 'Risk reduction', null], ['System verifications', 'Risk reduction', null],
      ['Residual rating', 'Residual risk estimation', null],
      ['Risk evaluation', 'Conclusion', null],
      ['Notes', 'Conclusion', null],
    ],
    'the order the assessment is made in, and only what relates to the scenario directly: the scenario as identifier, designation and title with its event and consequence, the hazards, actors, tasks and phases under Hazardous situation, the ratings around the measures, functions, requirements and verifications under Risk reduction, the conclusion last'
  );
  ok(columns.filter((column) => / (identifier|designation)$/.test(column.text)).every((column) => column.narrow === true), 'the identifier and designation columns are narrow');
  ok(columns.filter((column) => column.group === 'Hazardous situation' || column.group === 'Risk reduction').every((column) => column.width === 11), 'and a related list 11 ems wide, an identifier beside its glyph, the view setting its own ems');
  equal(view.sections[2].tables[0].fit, true, 'and the table fitted to its names, which never wrap');
  deepEqual([columns[3].width, columns[4].width, columns.find((column) => column.text === 'Initial severity rationale')?.width ?? columns.find((column) => column.text === 'Initial rating').width, columns.at(-1).width], [24, 15, 'tag', 30], 'a sentence that runs on 24, the consequence 15, a rating its kind, the notes 30');
  equal(new Set(columns.map((column) => column.text)).size, columns.length, 'and no two columns share a name');
  const rows = view.sections[2].tables[0].rows;
  const row = rows[0];
  equal(row.id, 'SCN-001', 'a row is about its scenario');
  const cell = (name, group = null, held = row) => held.cells[at(columns, name, group)];
  deepEqual([cell('Identifier', 'Accident scenario'), cell('Designation', 'Accident scenario'), cell('Title', 'Accident scenario')], [{ identifier: 'SCN-001' }, 'S-1', 'Contact with Moving Parts'], 'and opens on the scenario itself, its identifier, designation and title apart, named without a prefix since no other column shares the name');
  deepEqual(cell('Single hazards', 'Hazardous situation'), { entities: ['HAZ-001'] }, 'then the hazards contributing to it, each entity whole in one cell, its identifier with its label');
  deepEqual(cell('System actors', 'Hazardous situation'), { entities: ['ACT-001'] }, 'the actors exposed in it');
  deepEqual(cell('System tasks', 'Hazardous situation'), { entities: ['TSK-002'] }, 'the tasks giving rise to it');
  deepEqual(rows.map((held) => cell('System phases', 'Hazardous situation', held)), [{ entities: ['PHS-002'] }, { entities: ['PHS-003'] }, { entities: ['PHS-003'] }, { entities: ['PHS-003'] }], 'and the phases those tasks occur during, Operation for the first and Maintenance for the rest');
  deepEqual([cell('Hazardous event', 'Accident scenario'), cell('Potential consequence', 'Accident scenario')].map((held) => held.lines.length > 0 && held.lines.every((line) => typeof line === 'string')), [true, true], "the scenario's own text as lines");
  equal(cell('Hazardous event', 'Accident scenario').lines.join('\n'), model.nodes.get('SCN-001').attributes.hazardousEvent.trim(), 'as the scenario holds it');
  deepEqual(cell('Initial rating', 'Initial risk estimation'), '', 'an unrated initial risk, typed since the example chooses no method, and empty');
  deepEqual(cell('Protective measures', 'Risk reduction'), { entities: ['PRM-001', 'PRM-002', 'PRM-003'] }, 'the measures reducing its risk');
  deepEqual(cell('Safety functions', 'Risk reduction'), { entities: ['SAF-001', 'SAF-002'] }, 'and the safety functions realising those measures, one step through the measure');
  deepEqual([cell('System requirements', 'Risk reduction'), cell('System verifications', 'Risk reduction')], [{ entities: ['REQ-002', 'REQ-003', 'REQ-004'] }, { entities: ['VER-001', 'VER-002', 'VER-003'] }], 'the requirements expressing a listed measure or function as one list, each once, and the verifications verifying those');
  deepEqual([cell('System requirements', 'Risk reduction', rows[1]), cell('System verifications', 'Risk reduction', rows[1])], [{ entities: ['REQ-005'] }, { entities: [] }], 'a requirement of a measure alone, and no verification where none verifies it');
  deepEqual([cell('Residual rating', 'Residual risk estimation'), cell('Risk evaluation', 'Conclusion')], ['', { lines: [model.nodes.get('SCN-001').attributes.evaluation.trim()] }], 'an unrated residual risk likewise, and the evaluation of it in a column of its own');
}

// --- V-TST-160 Rated scenarios spread over parameter columns (F-VIE-001, F-VIE-003) ---

{
  const rated = unrated();
  Object.assign(rated.attributes, { estimationMethod: 'Risk graph (ISO/TR 14121-2:2012, 6.3.2)' });
  Object.assign(rated.nodes.get('SCN-001').attributes, {
    initialS: 'S2', initialF: 'F2', initialO: 'O3', initialA: 'A2', initialSRationale: 'Amputation is credible at the tool',
    residualS: 'S2', residualF: 'F1', residualO: 'O1', residualA: 'A2',
    evaluation: 'Acceptable.',
  });
  const view = buildRiskView(rated);
  const columns = view.sections[2].tables[0].columns.map(asColumn);
  const initial = at(columns, 'Initial severity', 'Initial risk estimation');
  deepEqual(
    columns.slice(initial, initial + 9).map((column) => [column.text, column.group ?? null, column.narrow === true]),
    [
      ['Initial severity', 'Initial risk estimation', true], ['Initial severity rationale', 'Initial risk estimation', false],
      ['Initial exposure', 'Initial risk estimation', true], ['Initial exposure rationale', 'Initial risk estimation', false],
      ['Initial occurrence', 'Initial risk estimation', true], ['Initial occurrence rationale', 'Initial risk estimation', false],
      ['Initial avoidance', 'Initial risk estimation', true], ['Initial avoidance rationale', 'Initial risk estimation', false],
      ['Initial rating', 'Initial risk estimation', true],
    ],
    "under the project's method, all under the rating's name, each parameter named in full with its rationale beside it, then the rating"
  );
  const first = view.sections[2].tables[0].rows[0].cells;
  deepEqual([0, 2, 4, 6].map((k) => first[initial + k].code), ['S2', 'F2', 'O3', 'A2'], 'the codes stand in their columns');
  deepEqual([first[initial], first[initial + 1]], [{ code: 'S2', name: 'Severity', value: 'S2', rationale: 'Amputation is credible at the tool' }, { lines: ['Amputation is credible at the tool'] }], 'each with its parameter, value and rationale for its tooltip, as the editor shows them, and the rationale given for it in the next column');
  deepEqual([first[initial + 2], first[initial + 3]], [{ code: 'F2', name: 'Exposure', value: 'F2', rationale: '' }, { lines: [''] }], 'and an empty cell where no rationale is given');
  equal(first[initial + 8].outcome.outcome, 'RI 6 (highest)', 'and the rating it comes to');
  equal(first[initial + 8].outcome.tone, 'high', 'with its tone');
  equal(first[at(columns, 'Residual rating', 'Residual risk estimation')].outcome.outcome, 'RI 2 (lowest)', 'the residual likewise');
  equal(first[at(columns, 'Risk evaluation', 'Conclusion')].lines[0], 'Acceptable.', 'with the risk evaluation in its own column');
  const second = view.sections[2].tables[0].rows[1].cells;
  deepEqual(second.slice(initial, initial + 4), [{ code: '', name: 'Severity', value: '', rationale: '' }, { lines: [''] }, { code: '', name: 'Exposure', value: '', rationale: '' }, { lines: [''] }], 'an unrated scenario shows empty cells under the parameters');
  equal(second[initial + 8].outcome.outcome, null, 'and no outcome');
  deepEqual(ratingColumns('Initial risk estimation', 'No such method'), [{ text: 'Initial rating', group: 'Initial risk estimation', narrow: true, width: 'tag' }], 'an unknown method gives the rating column alone');
  deepEqual(ratingColumns('Residual risk estimation', 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)').map((column) => column.text), ['Residual severity', 'Residual severity rationale', 'Residual probability', 'Residual probability rationale', 'Residual rating'], 'each method names its columns in full by the rating and its parameters, a rationale beside each');
  deepEqual(ratingCells(rated.nodes.get('SCN-001'), 'Initial risk estimation', 'No such method'), [{ outcome: null }], 'and an empty outcome');
  deepEqual(ratingColumns('Initial risk estimation', ''), [{ text: 'Initial rating', group: 'Initial risk estimation', width: 'tag' }], 'with no method chosen the typed rating is one column, wide enough for words');
  const typed = unrated();
  Object.assign(typed.nodes.get('SCN-001').attributes, { initialRating: ' Tolerable ' });
  deepEqual(ratingCells(typed.nodes.get('SCN-001'), 'Initial risk estimation', ''), ['Tolerable'], 'holding what was typed, trimmed');
  deepEqual(ratingCells(typed.nodes.get('SCN-002'), 'Initial risk estimation', ''), [''], 'or nothing');
}

// --- V-TST-161 The renderer's pure parts (F-VIE-001) -------------------------

equal(columnText('Scenario'), 'Scenario', 'a bare column is its name');
equal(columnText({ text: 'S', title: 'Severity', group: 'Initial risk estimation' }), 'Severity', 'a column exports its full name, its group standing in a row of its own');
equal(columnText({ text: 'V1', sub: 'Emergency Stop Test', group: 'Test' }), 'V1 Emergency Stop Test', 'a sub-line follows');

equal(cellText('plain', labelOf), 'plain', 'text is itself');
equal(cellText({ entities: ['SCN-001', 'HAZ-001'] }, labelOf), 'SCN-001 [S-1] Contact with Moving Parts; HAZ-001 [1.1] Moving objects / parts', 'entities read as identifier and label');
equal(cellText({ identifiers: ['SCN-001', 'HAZ-001'] }, labelOf), 'SCN-001; HAZ-001', 'identifiers read as themselves');
equal(cellText({ code: 'S2', title: 'Severity: S2' }, labelOf), 'S2', 'a parameter is its code');
equal(cellText({ outcome: { outcome: '6 (highest)', tone: 'high', parameters: [] } }, labelOf), '6 (highest)', 'a rating is its outcome');
equal(cellText({ outcome: null }, labelOf), '', 'an unrated one is empty');
equal(cellText({ choice: 'Yes' }, labelOf), 'Yes', 'a choice is its value');
equal(cellText({ choices: ['Mechanical', 'Software'] }, labelOf), 'Mechanical; Software', 'a set lists its values');
equal(cellText({ lines: ['a', 'b'] }, labelOf), 'a; b', 'lines join');
equal(cellText(null, labelOf), '', 'nothing is empty');

{
  const rows = [
    { id: 'SCN-002', cells: [{ entities: ['SCN-002'] }, { outcome: { outcome: '2 (lowest)', tone: 'low', parameters: [] } }, 'b'] },
    { id: 'SCN-001', cells: [{ entities: ['SCN-001'] }, { outcome: { outcome: '6 (highest)', tone: 'high', parameters: [] } }, 'a'] },
    { id: 'SCN-003', cells: [{ entities: ['SCN-003'] }, { outcome: null }, ''] },
  ];
  const ids = (sorted) => sorted.map((row) => row.id).join(' ');
  equal(ids(sortRows(rows, null, labelOf)), 'SCN-002 SCN-001 SCN-003', 'no sort keeps the order');
  equal(ids(sortRows(rows, { column: 0, direction: 'asc' }, labelOf)), 'SCN-001 SCN-002 SCN-003', 'entities sort by identifier');
  equal(ids(sortRows(rows, { column: 0, direction: 'desc' }, labelOf)), 'SCN-003 SCN-002 SCN-001', 'and back');
  equal(ids(sortRows(rows, { column: 1, direction: 'asc' }, labelOf)), 'SCN-002 SCN-001 SCN-003', 'ratings sort by their number, the unrated last');
  equal(ids(sortRows(rows, { column: 1, direction: 'desc' }, labelOf)), 'SCN-001 SCN-002 SCN-003', 'the unrated last either way');
  equal(ids(sortRows(rows, { column: 2, direction: 'asc' }, labelOf)), 'SCN-001 SCN-002 SCN-003', 'text sorts as text, the empty last');
  equal(rows[0].id, 'SCN-002', 'the rows given are not reordered');
}

deepEqual(groupEdges(['A', { text: 'b', group: 'G' }, { text: 'c', group: 'G' }, { text: 'd', group: 'H' }, 'E']), ['', 'first', 'last', 'first last', ''], 'a group knows its first and last column, a lone one is both');

// --- V-TST-162 Saved as an Excel workbook (F-VIE-001) ------------------------

{
  equal(exportText({ entities: ['SCN-001', 'HAZ-001'] }, labelOf), 'SCN-001 [S-1] Contact with Moving Parts\nHAZ-001 [1.1] Moving objects / parts', 'entities on lines of their own');
  equal(exportText({ identifiers: ['SCN-001', 'HAZ-001'] }, labelOf), 'SCN-001\nHAZ-001', 'identifiers on lines of their own');
  equal(exportText({ code: 'Serious', title: 'Severity: Serious', note: 'An injury that does not heal.' }, labelOf), 'Serious: An injury that does not heal.', 'a rating value followed by its rationale');
  equal(exportText({ outcome: { outcome: 'Low', tone: 'low', parameters: [] }, note: 'Acceptable.' }, labelOf), 'Low: Acceptable.', 'a rating followed by the evaluation');
  equal(exportText({ code: 'Serious', title: '', note: '' }, labelOf), 'Serious', 'a value alone where no text is given');
  equal(exportText({ outcome: null, note: '' }, labelOf), '', 'an unrated one empty');
  equal(exportText({ lines: ['Crushing.', ''] }, labelOf), 'Crushing.', 'text as written');
  const sheets = viewSheets(buildRiskView(model), labelOf);
  deepEqual([sheets.map((sheet) => sheet.name), sheets[2].rows.length, sheets[5].rows.length], [['Project', 'Revisions', 'All scenarios (4)', 'Installation (0)', 'Operation (1)', 'Maintenance (3)', 'Dismantling (0)'], 4, 3], 'a sheet per tab, named as the tab');
  const scenarioSheet = sheets[2];
  deepEqual([scenarioSheet.bands.every((band) => band === ''), scenarioSheet.groups.slice(4, 10), scenarioSheet.headers.slice(0, 10)], [true, ['Accident scenario', 'Hazardous situation', 'Hazardous situation', 'Hazardous situation', 'Hazardous situation', 'Initial risk estimation'], ['Identifier', 'Designation', 'Title', 'Hazardous event', 'Potential consequence', 'Single hazards', 'System actors', 'System tasks', 'System phases', 'Initial rating']], 'the groups over the columns, a related list one column named by its type');
  deepEqual([scenarioSheet.widths[3], scenarioSheet.widths[5], scenarioSheet.widths[scenarioSheet.headers.indexOf('System verifications')], sheetWidth(11)], [48, 22, 24, 22], "the view's own ems reach the sheet as the kinds' do, and a fitted table's column is never narrower than its name");
  equal(new Set(scenarioSheet.headers).size, scenarioSheet.headers.length, 'no two columns of the sheet share a name');
  const measures = scenarioSheet.headers.indexOf('Protective measures');
  deepEqual([scenarioSheet.rows[0][0].text, scenarioSheet.rows[0][1].text, scenarioSheet.rows[0][5].text, scenarioSheet.rows[0][measures].text], ['SCN-001', 'S-1', 'HAZ-001 [1.1] Moving objects / parts', ['PRM-001', 'PRM-002', 'PRM-003'].map((id) => `${id} ${labelOf(id)}`).join('\n')], 'and each cell as the exports write it, the scenario apart and each related entity a line of identifier and label');
  const view = buildRiskView(model);
  deepEqual([savedPart(view).filename, savedPart(view).built.sections.length, savedPart({ title: 'A/B: C?', sections: [] }).filename], ['Risk assessment report.xlsx', 7, 'A-B- C-.xlsx'], 'saved whole from any tab, every tab a sheet, the file named for the view with what a file name cannot hold replaced');
}

// --- V-TST-163 The safety function specification over the example (F-VIE-001, F-VIE-004) ---

{
  const rated = loadProject(EXAMPLE_PROJECT).model;
  const ratedLabel = (id) => entityLabel(rated.nodes.get(id));
  const view = buildSafetyView(rated);
  deepEqual([view.title, view.exports, view.saves], ['Safety function specification', ['excel'], 'whole'], 'titled, saved as Excel alone, every tab whichever is open');
  deepEqual(view.sections.map((section) => [section.name, section.tables.length, section.tables[0].rows.length, section.tables[0].fit ?? null]), [['Project', 1, 6, null], ['Revisions', 1, 5, null], ['Safety concept', 1, 4, true], ['Requirements', 1, 2, true], ['Verification', 1, 2, true], ['Results', 1, 2, true]], 'the project and its revisions, then one row per function, one per requirement expressing any function, one per verification verifying any of those, and one per run, each table fitted to its names');
  deepEqual(view.sections.slice(0, 2), buildModelView(rated).sections.slice(0, 2), 'the project and its revisions as the workbook has them');
  const columns = (i) => view.sections[i].tables[0].columns.map(asColumn);
  const cells = (i, r = 0) => view.sections[i].tables[0].rows[r].cells.map((held) => exportText(held, ratedLabel));
  for (const [i, section] of view.sections.entries()) {
    equal(new Set(columns(i).map((column) => column.text)).size, columns(i).length, `${section.name}: no two columns share a name`);
    ok(columns(i).every((column) => column.group), `${section.name}: every column stands in a group`);
    equal(section.tables[0].sortable !== false, i !== 0, `${section.name}: every column sortable, but the project's fields which stand in their own order`);
  }
  deepEqual(view.sections[2].tables[0].rows.map((row) => row.id), ['SAF-001', 'SAF-002', 'SAF-003', 'SAF-004'], 'a function followed by the functions it decomposes into, depth first');
  const concept = columns(2);
  deepEqual(concept.slice(0, 4).map((column) => [column.text, column.group, column.width]), [['Identifier', 'Safety function', 'identifier'], ['Designation', 'Safety function', 'designation'], ['Title', 'Safety function', 16], ['Description', 'Safety function', 24]], 'the function opens its row as identifier, designation, title and description under Safety function, named plainly since one type opens the rows');
  deepEqual([concept.filter((column) => column.group === 'Behaviour').length, concept.filter((column) => column.group === 'Characteristics').length, concept.filter((column) => column.group === 'Fault handling').length], [8, 10, 8], "then every attribute under its tab's name");
  deepEqual(concept.slice(-5).map((column) => [column.text, column.group, column.width]), [['Part of', 'Architecture', 11], ['Decomposes into', 'Architecture', 11], ['Allocated to', 'Architecture', 11], ['Diagram', 'Annotations', 'text'], ['Notes', 'Annotations', 30]], 'then under Architecture what it is part of, decomposes into and is allocated to, and last under Annotations its diagram\'s file and its notes, as the workbook has them');
  deepEqual([cells(2, 1).slice(-5, -2), cells(2, 2).slice(-5, -2), cells(2, 2).at(-2), view.files.length, view.files[0].name], [['', 'SAF-003\nSAF-004', 'ELM-003'], ['SAF-002', '', 'ELM-007'], 'diagrams/SAF-003.svg', 4, 'diagrams/SAF-001.svg'], 'a function lists its parts, a part its whole, and each the elements it is allocated to, as identifiers, and names the file its drawing is saved as beside the specification');
  const level = concept.findIndex((column) => column.text === 'Required integrity level');
  deepEqual([concept[level - 1].text, cells(2, 1)[level]], ['Environmental conditions', 'PL d'], 'the required integrity level stands once, as the variant of the standard in force reads it');
  const group = ATTRIBUTES.SAF.groups.find((held) => held.name === 'Characteristics');
  deepEqual([specifiedFields(group, { standard: 'EN IEC 62061:2021' })[1].key, specifiedFields(group, {})[1].key], ['sil', 'ownLevel'], 'under the other standard the level in SIL, under none the level typed');
  deepEqual(columns(3).map((column) => [column.text, column.group]), [['Identifier', 'System requirement'], ['Designation', 'System requirement'], ['Title', 'System requirement'], ['Pattern', 'System requirement'], ['Verification method', 'System requirement'], ['Requirement', 'System requirement'], ['Rationale', 'System requirement'], ['Notes', 'System requirement'], ['Safety functions', 'Relationships'], ['System verifications', 'Relationships']], "a requirement's row carries its attributes and, under Relationships, the functions it expresses and the verifications verifying it");
  deepEqual([view.sections[3].tables[0].rows.map((row) => row.id), cells(3, 0).slice(0, 3), cells(3, 0).slice(-2), cells(3, 1).slice(-2)], [['REQ-003', 'REQ-004'], ['REQ-003', 'R-1.2', 'Guard Interlocking'], ['SAF-002', 'VER-002'], ['SAF-001', 'VER-001']], 'one row per requirement expressing any function, each once, in identifier order, traced to its functions and verifications');
  deepEqual(columns(4).map((column) => [column.text, column.group]).filter((held, i) => i < 3 || i > 8), [['Identifier', 'System verification'], ['Designation', 'System verification'], ['Title', 'System verification'], ['System requirements', 'Relationships'], ['Safety functions', 'Relationships']], "a verification's row carries its attributes and, under Relationships, the requirements it verifies and the functions those express");
  deepEqual([view.sections[4].tables[0].rows.map((row) => row.id), cells(4, 1).slice(0, 3), cells(4, 1).slice(-2)], [['VER-001', 'VER-002'], ['VER-002', 'V-2', 'Interlock Test'], ['REQ-003', 'SAF-002']], 'one row per verification verifying any of those requirements, each once, traced back to the requirement and the function');
  deepEqual([columns(5).map((column) => [column.text, column.group]), cells(5, 1)], [[['Identifier', 'Verification'], ['No.', 'Result'], ['Date', 'Result'], ['Performed by', 'Result'], ['Result', 'Result'], ['Remarks', 'Result']], ['VER-002', '1', '2026-09-20', 'Commissioning engineer', 'Passed', 'Lock released after standstill on every attempt.']], "one row per run under the verification's identifier, as the workbook has them");
  deepEqual([columns(3).find((column) => column.text === 'Notes').width, columns(4).find((column) => column.text === 'Requirement')?.width ?? columns(4).find((column) => column.text === 'Verification procedure').width, columns(5).find((column) => column.text === 'Remarks').width], [30, 24, 30], "the risk assessment's widths, prose 24 and the notes and remarks 30");
  const bare = unrated();
  for (const [key, relationship] of [...bare.relationships.entries()]) if (relationship.type === 'req-expresses-saf') bare.relationships.delete(key);
  deepEqual(buildSafetyView(bare).sections.slice(3).map((section) => section.tables[0].rows), [[{ id: null, cells: columns(3).map(() => '') }], [{ id: null, cells: columns(4).map(() => '') }], [{ id: null, cells: columns(5).map(() => '') }]], 'with no requirement expressing a function the three tables show one empty row each');
  deepEqual([savedPart(view).filename, savedPart(view).built.sections.length], ['Safety function specification.xlsx', 6], 'a save takes every tab whichever is open');
  deepEqual(viewSheets(view, ratedLabel).map((sheet) => [sheet.name, sheet.rows.length, new Set(sheet.headers).size === sheet.headers.length]), [['Project', 6, true], ['Revisions', 5, true], ['Safety concept', 4, true], ['Requirements', 2, true], ['Verification', 2, true], ['Results', 2, true]], 'a sheet per tab, every column name unique on its sheet');
}

// --- V-TST-212 The model workbook over the example (F-VIE-001, F-VIE-005) ---

{
  const whole = loadProject(EXAMPLE_PROJECT).model;
  const wholeLabel = (id) => entityLabel(whole.nodes.get(id));
  const view = buildModelView(whole);
  deepEqual([view.title, view.exports, view.saves], ['Project model workbook', ['excel'], 'whole'], 'titled, saved as Excel alone, every tab whichever is open');
  deepEqual(view.sections.map((section) => section.name), ['Project', 'Revisions', 'Messages', 'Relationships', ...Object.keys(ENTITY_TYPES).flatMap((code) => (code === 'VER' ? [listed(code), 'Verification results'] : [listed(code)]))], 'the project, its revisions, its messages and the relationships, then a tab per entity type in metamodel order, the verification results right after the system verifications');
  deepEqual([listed('LEG'), listed('NTB'), listed('HAZ'), listed('CAS')], ['European legislation', 'Notified bodies', 'Single hazards', 'Conformity assessments'], 'a tab is named by its type in the plural, legislation being its own');
  const project = view.sections[0].tables[0];
  deepEqual([project.columns.map(asColumn).map((column) => column.text), project.rows[0].cells, project.rows[1].cells, project.rows.map((row) => row.cells[0])], [['Field', 'Value'], ['Name', 'Example project'], ['Designation', { lines: ['EX-1'] }], ['Name', 'Designation', 'Organisation', 'Description', 'Risk estimation method', 'Notes']], "the project as field and value, its name first, then every attribute but the revisions table");
  const revisions = view.sections[1].tables[0];
  deepEqual([revisions.columns.map(asColumn).map((column) => [column.text, column.group]), revisions.rows.length, revisions.rows[0].cells.map((held) => exportText(held, wholeLabel))], [[['Revision', 'Revisions'], ['Date', 'Revisions'], ['Author', 'Revisions'], ['Changes', 'Revisions']], 5, ['0.1', '2026-02-10', 'L. Berg', 'First draft from the design review, the elements and the hazards identified.']], 'the revisions a sheet of their own, a row per revision under the table\'s columns');
  const tab = (code) => view.sections.find((section) => section.name === listed(code)).tables[0];
  const columns = (code) => tab(code).columns.map(asColumn);
  const hazards = tab('HAZ');
  deepEqual(columns('HAZ').map((column) => [column.text, column.group ?? null]), [['Identifier', 'Hazard'], ['Designation', 'Hazard'], ['Title', 'Hazard'], ['Description', 'Hazard'], ['Protective measures', 'Elimination'], ['Eliminated', 'Elimination'], ['Rationale', 'Elimination'], ['Diagram', 'Annotations'], ['Notes', 'Annotations']], "a tab's columns in the editor's order: the identifier under the type's first tab, every attribute under its tab, and the diagram's file where the Diagram tab stands, before the notes, the two under Annotations, every column in a group");
  const first = hazards.rows.find((row) => row.id === 'HAZ-001').cells.map((held) => exportText(held, wholeLabel));
  deepEqual([first.slice(0, 3), first.at(-2)], [['HAZ-001', '1.1', 'Moving objects / parts'], 'diagrams/HAZ-001.svg'], 'the identifier first and the diagram before the notes, named by the file it is saved as beside the workbook');
  deepEqual(hazards.rows.map((row) => row.id).slice(0, 2), ['HAZ-003', 'HAZ-007'], 'the rows in tree order, a hazard under the element that exhibits it, not in identifier order');
  const scenario = tab('SCN').rows[0].cells;
  const scenarioColumns = columns('SCN');
  deepEqual(scenarioColumns.filter((column) => column.group === 'Risk').map((column) => column.text), ['Initial severity', 'Initial severity rationale', 'Initial probability', 'Initial probability rationale', 'Initial rating', 'Protective measures', 'Residual severity', 'Residual severity rationale', 'Residual probability', 'Residual probability rationale', 'Residual rating', 'Risk evaluation'], 'a rating is its parameters with their rationales and what it comes to under the method in force, every column of the Risk tab under its name, the measures recorded with the residual rating standing before it');
  const at = (text) => scenarioColumns.findIndex((column) => column.text === text);
  deepEqual([exportText(scenario[at('Initial severity')], wholeLabel), exportText(scenario[at('Initial rating')], wholeLabel)], ['Serious', 'High'], 'each parameter read as its value and the rating as what it comes to');
  ok(exportText(scenario[at('Initial severity rationale')], wholeLabel).length > 0, 'with the rationale given for the parameter beside it');
  equal(scenarioColumns.filter((column) => column.text === 'Initial risk estimation').length, 0, 'the rating no longer one column of its outcome alone');
  ok(!columns('VER').some((column) => column.text === 'Runs') && !columns('SCN').some((column) => column.text === 'Filed under'), 'no tab carries a table attribute nor where an entity is filed');
  const runs = view.sections.find((section) => section.name === 'Verification results').tables[0];
  deepEqual([runs.columns.map(asColumn).map((column) => [column.text, column.group]), runs.rows[0].cells.map((held) => exportText(held, wholeLabel))], [[['Identifier', 'Verification'], ['No.', 'Result'], ['Date', 'Result'], ['Performed by', 'Result'], ['Result', 'Result'], ['Remarks', 'Result']], ['VER-001', '1', '2026-09-20', 'Commissioning engineer', 'Passed', 'Both stops within the response time. No restart on release.']], "the verification results a sheet of their own, the verification's identifier under its first tab and the run's number and columns under the Result tab");
  ok(Object.keys(ENTITY_TYPES).every((code) => typeColumns(code).every((column) => column.key !== 'drawing')), 'no tab carries a drawing');
  for (const code of Object.keys(ENTITY_TYPES)) {
    const held = tab(code);
    equal(new Set(held.columns.map(columnText)).size, held.columns.length, `${code}: no two columns share a full name`);
    ok(held.columns.map(asColumn).every((column) => column.group), `${code}: every column stands in a group, so the head carries the bands and the rules the risk assessment report has`);
    ok(held.rows.length > 0 && held.rows.every((row) => row.cells.length === held.columns.length), `${code}: every row fills every column`);
  }
  const ids = view.sections.filter((section) => Object.keys(ENTITY_TYPES).map(listed).includes(section.name)).flatMap((section) => section.tables[0].rows.map((row) => row.id)).filter(Boolean);
  equal(ids.length, [...whole.nodes.values()].filter((node) => node.kind === 'entity').length, 'every entity of the model is on one tab');
  const messages = view.sections.find((section) => section.name === 'Messages').tables[0];
  deepEqual([messages.columns.map(asColumn).map((column) => [column.text, column.group]), messages.rows.map((row) => row.cells.map((held) => exportText(held, wholeLabel)))], [[['Identifier', 'Messages'], ['Concerns', 'Messages'], ['Message', 'Messages']], [['HAZ-007', 'PRM-008', 'PRM-008 was removed since the last review.'], ['SCN-001', 'PRM-002', 'PRM-002 was changed since the last review.'], ['SCN-004', 'PRM-005', 'PRM-005 was added since the last review.']]], 'the messages a sheet of their own, one row per message as the Messages tab has them, the entity, the measure it concerns and what happened');
  const relationships = view.sections.find((section) => section.name === 'Relationships').tables[0];
  deepEqual([relationships.columns.map(asColumn).map((column) => [column.text, column.group]), relationships.rows.length, relationships.rows[0].cells.map((held) => exportText(held, wholeLabel))], [[['Source identifier', 'Source'], ['Source designation', 'Source'], ['Source title', 'Source'], ['Label', 'Relationship'], ['Target identifier', 'Target'], ['Target designation', 'Target'], ['Target title', 'Target']], whole.relationships.size, ['ELM-001', 'M-1', 'Machine', 'decomposes into', 'ELM-002', 'M-1.1', 'Control System']], 'the relationships one row each, each end as identifier, designation and title under its side, the label between, and the one place they stand');
  deepEqual([savedPart(view).filename, savedPart(view).built.sections.length], ['Project model workbook.xlsx', 23], 'a save takes every tab whichever is open');
  ok(viewSheets(view, wholeLabel).every((sheet) => new Set(sheet.headers).size === sheet.headers.length), 'every sheet of the workbook has unique column names');
  const drawn = [...whole.nodes.values()].filter((node) => node.kind === 'entity' && (node.attributes.drawing ?? '') !== '');
  deepEqual([view.files.length, view.files.every((file) => /^diagrams\/[A-Z]{3}-\d{3}\.svg$/.test(file.name)), view.files.find((file) => file.name === 'diagrams/SAF-001.svg')?.text === whole.nodes.get('SAF-001').attributes.drawing, view.sections.some((section) => section.name === 'Diagrams')], [drawn.length, true, true, false], 'the files saved beside the workbook, one per drawing, as stored, named on each type sheet and on no tab of their own');
  ok(viewSheets(view, wholeLabel).every((sheet) => sheet.groups.every(Boolean)), 'every column of every sheet stands under a name, the editor\'s tab or the sheet\'s own, so a sheet carries its name');
  const hazardSheet = viewSheets(view, wholeLabel).find((sheet) => sheet.name === 'Single hazards');
  deepEqual(['Identifier', 'Designation', 'Title', 'Description'].map((header) => hazardSheet.widths[hazardSheet.headers.indexOf(header)]), [sheetWidth('identifier'), sheetWidth('designation'), sheetWidth('title'), sheetWidth('prose')], "a sheet's columns take the widths of the page's, derived from the same kinds");
  deepEqual([sheetWidth('identifier'), sheetWidth('title'), sheetWidth('prose')], [20, 44, 68], 'the page\'s pixels over the seven an Excel character takes');
}

// --- V-TST-218 An empty field stays empty beside the project's (F-VIE-001, F-VIE-004, F-VIE-005) ---

{
  const held = loadProject(EXAMPLE_PROJECT).model;
  held.attributes.description = 'The project, not the entity.';
  held.attributes.notes = 'The project, not the entity.';
  for (const id of ['HAZ-001', 'SAF-001']) for (const key of ['description', 'notes', 'reference']) delete held.nodes.get(id).attributes[key];
  const heldLabel = (id) => entityLabel(held.nodes.get(id));
  const workbook = buildModelView(held);
  const hazards = workbook.sections.find((section) => section.name === listed('HAZ')).tables[0];
  const hazardColumns = hazards.columns.map(columnText);
  const hazard = hazards.rows.find((row) => row.id === 'HAZ-001').cells.map((cell) => exportText(cell, heldLabel));
  deepEqual(['Designation', 'Description', 'Notes'].map((name) => hazard[hazardColumns.indexOf(name)]), ['', '', ''], 'the workbook shows an empty designation, description and notes for the hazard whose fields are empty, not the project\'s');
  const concept = buildSafetyView(held).sections[2].tables[0];
  const conceptColumns = concept.columns.map(columnText);
  const saf = concept.rows.find((row) => row.id === 'SAF-001').cells.map((cell) => exportText(cell, heldLabel));
  deepEqual(['Designation', 'Description', 'Notes'].map((name) => saf[conceptColumns.indexOf(name)]), ['', '', ''], 'and so does the safety concept for the function');
  deepEqual([projectReads('SCN', held.attributes), projectReads('SAF', held.attributes), projectReads('HAZ', held.attributes)], [{ estimationMethod: 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)' }, {}, {}], 'what a type reads from the project is the choice its groups wait on, the method for a scenario and nothing for a function, which carries its own standard, or a hazard');
  deepEqual([hazard[hazardColumns.indexOf('Identifier')], saf[conceptColumns.indexOf('Identifier')]], ['HAZ-001', 'SAF-001'], 'the rows are the ones with the fields cleared');
}

// --- V-TST-184 A saved view names what wrote it (F-VIE-001) -------------------

equal(savedLine('Mixer line', new Date(2026, 9, 14)), `Mixer line, saved 14 October 2026 by openconformity ${VERSION}`, 'the line under the title names the project, the date and the software with its version');
equal(savedLine('   ', new Date(2026, 0, 1)), `Untitled, saved 1 January 2026 by openconformity ${VERSION}`, 'an unnamed project is Untitled');
equal(savedLine('Mixer line', new Date(2026, 9, 14), latestRevision(model)), `Mixer line, revision 1.2 of 1 November 2026, saved 14 October 2026 by openconformity ${VERSION}`, "and the project's latest revision, its mark and date, stands between the name and the saving");
{
  const held = { ...model, attributes: { ...model.attributes } };
  held.attributes.revisions = 'B\t\tA\t';
  equal(latestRevision(held), 'revision B', 'a revision without a date is its mark alone');
  held.attributes.revisions = '\t2026-02-03\t\t';
  equal(latestRevision(held), 'revision of 3 February 2026', 'one without a mark its date alone');
  held.attributes.revisions = 'A\tspring\t\t';
  equal(latestRevision(held), 'revision A of spring', 'a date not written as a date stands as written');
  delete held.attributes.revisions;
  equal(latestRevision(held), '', 'and a project without a revision adds nothing to the line');
}

summary('test-views');
