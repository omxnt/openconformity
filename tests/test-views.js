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
import { typeColumns } from '../app/modules/type-columns.js';
import { ENTITY_TYPES, RELATIONSHIP_TYPES } from '../app/modules/metamodel.js';
import { ATTRIBUTES } from '../app/modules/attributes.js';
import { asColumn, columnText, cellText, exportText, viewSheets, savedPart, sectionMarkdown, sortRows, groupEdges, savedLine, latestRevision } from '../app/modules/views.js';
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

deepEqual(VIEWS.map((view) => [view.id, view.name, typeof view.build]), [['risk', 'Risk assessment report', 'function'], ['safety', 'Safety function specification', 'function'], ['model', 'Model workbook', 'function']], 'the risk assessment, then the safety function specification, each built by a function of the model');
equal(RISK_VIEW.build, buildRiskView, 'registered under its builder');

// --- V-TST-159 The risk assessment over the example (F-VIE-001, F-VIE-003) ---

/** The index of a column by its text and, where it has one, its group. */
const at = (columns, name, group = null) => columns.map(asColumn).findIndex((column) => column.text === name && (column.group ?? null) === group);

{
  const view = buildRiskView(model);
  equal(view.title, 'Risk assessment report', 'titled, which names the saved file');
  deepEqual(
    view.sections.map((section) => [section.name, section.tables[0].rows.length]),
    [['All scenarios (4)', 4], ['Installation (0)', 0], ['Operation (1)', 1], ['Maintenance (3)', 3], ['Dismantling (0)', 0]],
    'every scenario on the first tab, then each phase holding the scenarios its tasks give rise to, named by its title alone, each tab counting its rows in its name'
  );
  ok(view.sections.every((section) => !('lead' in section)), 'and no text above a table, the tab naming what it holds');
  const columns = view.sections[0].tables[0].columns.map(asColumn);
  deepEqual(
    columns.map((column) => [column.text, column.group ?? null, column.band ?? null]),
    [
      ['Scenario identifier', 'Accident scenario', null], ['Scenario designation', 'Accident scenario', null], ['Scenario title', 'Accident scenario', null], ['Hazardous event', 'Accident scenario', null], ['Potential consequence', 'Accident scenario', null],
      ['Hazard identifier', 'Single hazards', null], ['Hazard designation', 'Single hazards', null], ['Hazard title', 'Single hazards', null],
      ['Actor identifier', 'System actors', null], ['Actor designation', 'System actors', null], ['Actor title', 'System actors', null],
      ['Task identifier', 'System tasks', null], ['Task designation', 'System tasks', null], ['Task title', 'System tasks', null],
      ['Initial rating', 'Initial risk estimation', null],
      ['Measure identifier', 'Protective measures', null], ['Measure designation', 'Protective measures', null], ['Measure title', 'Protective measures', null],
      ['Function identifier', 'Safety functions', null], ['Function designation', 'Safety functions', null], ['Function title', 'Safety functions', null],
      ['Residual rating', 'Residual risk estimation', null],
      ['Risk evaluation', 'Conclusion', null],
      ['Notes', 'Conclusion', null],
    ],
    'the order the assessment is made in, and only what relates to the scenario directly: the scenario as identifier, designation and title with its event and consequence, the hazards, actors and tasks walked from the links, each type a group of identifier, designation and title named in full, the ratings around the measures reducing its risk and the functions realising them, the evaluation and the notes under Conclusion, and no band, so the head is two rows; with no scenario rated, each rating is one column under its group'
  );
  const row = view.sections[0].tables[0].rows[0];
  equal(row.id, 'SCN-001', 'a row is about its scenario');
  const cell = (name, group = null) => row.cells[at(columns, name, group)];
  deepEqual([cell('Scenario identifier', 'Accident scenario'), cell('Scenario designation', 'Accident scenario'), cell('Scenario title', 'Accident scenario')], [{ identifier: 'SCN-001' }, 'S-1', 'Contact with Moving Parts'], 'and opens on the scenario itself, its identifier, designation and title apart');
  deepEqual([cell('Hazard identifier', 'Single hazards'), cell('Hazard designation', 'Single hazards'), cell('Hazard title', 'Single hazards')], [{ identifiers: ['HAZ-001'] }, { lines: ['1.1'] }, { lines: ['Moving objects / parts'] }], 'then the hazards contributing to it, the identifiers, the designations and the titles in cells of their own, a line each');
  ok(columns.filter((column) => / (identifier|designation)$/.test(column.text)).every((column) => column.narrow === true), 'the identifier and designation columns are narrow');
  equal(new Set(columns.map((column) => column.text)).size, columns.length, 'and no two columns share a name');
  deepEqual(cell('Actor identifier', 'System actors'), { identifiers: ['ACT-001'] }, 'the actors exposed in it');
  deepEqual(cell('Task identifier', 'System tasks'), { identifiers: ['TSK-002'] }, 'the tasks giving rise to it');
  deepEqual([cell('Hazardous event', 'Accident scenario'), cell('Potential consequence', 'Accident scenario')].map((held) => held.lines.length > 0 && held.lines.every((line) => typeof line === 'string')), [true, true], "the scenario's own text as lines");
  equal(cell('Hazardous event', 'Accident scenario').lines.join('\n'), model.nodes.get('SCN-001').attributes.hazardousEvent.trim(), 'as the scenario holds it');
  deepEqual(cell('Initial rating', 'Initial risk estimation'), '', 'an unrated initial risk, typed since the example chooses no method, and empty');
  deepEqual(cell('Measure identifier', 'Protective measures'), { identifiers: ['PRM-001', 'PRM-002', 'PRM-003'] }, 'the measures reducing its risk');
  deepEqual([cell('Function identifier', 'Safety functions'), cell('Function title', 'Safety functions')], [{ identifiers: ['SAF-001', 'SAF-002'] }, { lines: ['Emergency Stop', 'Door Interlock'] }], 'and the safety functions realising those measures, one step through the measure');
  deepEqual([cell('Residual rating', 'Residual risk estimation'), cell('Risk evaluation', 'Conclusion')], ['', { lines: [model.nodes.get('SCN-001').attributes.evaluation.trim()] }], 'an unrated residual risk likewise, and the evaluation of it in a column of its own');
  equal(view.sections[3].tables[0].rows.map((held) => held.id).join(' '), 'SCN-002 SCN-003 SCN-004', 'Maintenance holds the scenarios its tasks give rise to, in id order');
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
  const columns = view.sections[0].tables[0].columns.map(asColumn);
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
  const first = view.sections[0].tables[0].rows[0].cells;
  deepEqual([0, 2, 4, 6].map((k) => first[initial + k].code), ['S2', 'F2', 'O3', 'A2'], 'the codes stand in their columns');
  deepEqual([first[initial].title, first[initial + 1]], ['Severity: S2', { lines: ['Amputation is credible at the tool'] }], 'each with its parameter and value behind it, and the rationale given for it in the next column');
  deepEqual([first[initial + 2].title, first[initial + 3]], ['Exposure: F2', { lines: [''] }], 'and an empty cell where no rationale is given');
  equal(first[initial + 8].outcome.outcome, 'RI 6 (highest)', 'and the rating it comes to');
  equal(first[initial + 8].outcome.tone, 'high', 'with its tone');
  equal(first[at(columns, 'Residual rating', 'Residual risk estimation')].outcome.outcome, 'RI 2 (lowest)', 'the residual likewise');
  equal(first[at(columns, 'Risk evaluation', 'Conclusion')].lines[0], 'Acceptable.', 'with the risk evaluation in its own column');
  const second = view.sections[0].tables[0].rows[1].cells;
  deepEqual(second.slice(initial, initial + 4), [{ code: '', title: '' }, { lines: [''] }, { code: '', title: '' }, { lines: [''] }], 'an unrated scenario shows empty cells under the parameters');
  equal(second[initial + 8].outcome.outcome, null, 'and no outcome');
  deepEqual(ratingColumns('Initial risk estimation', 'No such method'), [{ text: 'Initial rating', group: 'Initial risk estimation', narrow: true }], 'an unknown method gives the rating column alone');
  deepEqual(ratingColumns('Residual risk estimation', 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)').map((column) => column.text), ['Residual severity', 'Residual severity rationale', 'Residual probability', 'Residual probability rationale', 'Residual rating'], 'each method names its columns in full by the rating and its parameters, a rationale beside each');
  deepEqual(ratingCells(rated.nodes.get('SCN-001'), 'Initial risk estimation', 'No such method'), [{ outcome: null }], 'and an empty outcome');
  deepEqual(ratingColumns('Initial risk estimation', ''), [{ text: 'Initial rating', group: 'Initial risk estimation' }], 'with no method chosen the typed rating is one column, wide enough for words');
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
  deepEqual(sheets.map((sheet) => [sheet.name, sheet.rows.length]), [['All scenarios (4)', 4], ['Installation (0)', 0], ['Operation (1)', 1], ['Maintenance (3)', 3], ['Dismantling (0)', 0]], 'a sheet per tab, named as the tab');
  deepEqual([sheets[0].bands.every((band) => band === ''), sheets[0].groups.slice(4, 8), sheets[0].headers.slice(0, 8)], [true, ['Accident scenario', 'Single hazards', 'Single hazards', 'Single hazards'], ['Scenario identifier', 'Scenario designation', 'Scenario title', 'Hazardous event', 'Potential consequence', 'Hazard identifier', 'Hazard designation', 'Hazard title']], 'no band, the groups and the full column names as the two head rows, every name unique for a table');
  equal(new Set(sheets[0].headers).size, sheets[0].headers.length, 'no two columns of the sheet share a name');
  deepEqual([sheets[0].rows[0][0].text, sheets[0].rows[0][5].text, sheets[0].rows[0][6].text, sheets[0].rows[0][7].text], ['SCN-001', 'HAZ-001', '1.1', 'Moving objects / parts'], 'and each cell as the exports write it, the identifier, the designation and the title apart');
  const view = buildRiskView(model);
  const whole = savedPart(view, 0);
  deepEqual([whole.filename, whole.built.sections.length], ['Risk assessment report.xlsx', 5], 'saved from the first tab, which holds every row, the whole view goes, every tab a sheet');
  const phase = savedPart(view, 3);
  deepEqual([phase.filename, phase.built.sections.map((section) => section.name)], ['Risk assessment report - Maintenance.xlsx', ['Maintenance (3)']], 'saved from another tab, that tab alone, the file named for it');
}

// --- V-TST-163 The safety function specification over the example (F-VIE-001, F-VIE-004) ---

{
  const rated = loadProject(EXAMPLE_PROJECT).model;
  const ratedLabel = (id) => entityLabel(rated.nodes.get(id));
  const view = buildSafetyView(rated);
  deepEqual([view.title, view.exports, view.saves], ['Safety function specification', ['excel'], 'whole'], 'titled, saved as Excel alone, every function whichever tab is open');
  deepEqual(view.sections.map((section) => [section.name, section.tables.length, section.tables[0].rows.length]), [['Risk assessment', 1, 4], ['Safety concept', 1, 4], ['Architecture', 1, 4], ['Requirements', 1, 2], ['Verification', 1, 2], ['Results', 1, 2]], 'six tabs of one table each, a row per function on the first three, a row per requirement, verification and run on the rest');
  const columns = (i) => view.sections[i].tables[0].columns.map(asColumn);
  const cells = (i, r = 0) => view.sections[i].tables[0].rows[r].cells.map((held) => exportText(held, ratedLabel));
  for (const [i, section] of view.sections.entries()) {
    equal(new Set(columns(i).map((column) => column.text)).size, columns(i).length, `${section.name}: no two columns share a name`);
    deepEqual(columns(i).slice(0, 3).map((column) => [column.text, column.group]), [['Function identifier', 'Safety function'], ['Function designation', 'Safety function'], ['Function title', 'Safety function']], `${section.name}: every row opens on the function`);
    ok(section.tables[0].sortable === false, `${section.name}: in tree order, never sorted`);
  }
  deepEqual(view.sections[0].tables[0].rows.map((row) => row.id), ['SAF-001', 'SAF-002', 'SAF-003', 'SAF-004'], 'a function followed by the functions it decomposes into, depth first');
  deepEqual(columns(0).map((column) => column.group).filter((group, i, all) => all.indexOf(group) === i), ['Safety function', 'Single hazards', 'Accident scenarios', 'Protective measures'], 'the risk assessment names the hazards, scenarios and measures the function reduces');
  deepEqual(cells(0, 1), ['SAF-002', 'SF-2', 'Door Interlock', 'HAZ-001', '1.1', 'Moving objects / parts', 'SCN-001', 'S-1', 'Contact with Moving Parts', 'PRM-002', 'PM-2', 'Interlocked Guard'], 'the measure the function realises, the scenario it reduces and its hazard, as identifier, designation and title each');
  deepEqual(cells(0, 0).slice(3, 6), ['HAZ-001\nHAZ-003', '1.1\nH-3', 'Moving objects / parts\nUnexpected Start-up'], 'several entities a line each, in step across the three columns');
  const concept = columns(1);
  deepEqual([concept[3], concept.filter((column) => column.group === 'Behaviour').length, concept.filter((column) => column.group === 'Characteristics').length, concept.filter((column) => column.group === 'Fault handling').length, concept.at(-1)], [{ text: 'Description', group: 'Function' }, 8, 10, 8, { text: 'Notes', group: 'Notes' }], "the safety concept holds every attribute of the function under its tab's name, the designation and title in the opening columns, the drawing left out");
  const level = concept.findIndex((column) => column.text === 'Required integrity level');
  deepEqual([concept[level - 1].text, cells(1, 1)[level]], ['Environmental conditions', 'PL d'], 'the required integrity level stands once, as the variant of the standard in force reads it');
  const group = ATTRIBUTES.SAF.groups.find((held) => held.name === 'Characteristics');
  deepEqual([specifiedFields(group, { standard: 'EN IEC 62061:2021' })[1].key, specifiedFields(group, {})[1].key], ['sil', 'ownLevel'], 'under the other standard the level in SIL, under none the level typed');
  deepEqual(columns(2).slice(3).map((column) => [column.text, column.group]).filter((held, i) => i % 3 === 0), [['Whole identifier', 'Part of'], ['Part identifier', 'Decomposes into'], ['Element identifier', 'Allocated to']], 'the architecture names the whole the function is part of, its parts and its elements');
  deepEqual([cells(2, 1).slice(6, 9), cells(2, 2).slice(3, 6), cells(2, 1).slice(9)], [['SAF-003\nSAF-004', 'SF-2.1\nSF-2.2', 'Position Detection\nSafe Torque Off'], ['SAF-002', 'SF-2', 'Door Interlock'], ['ELM-003', 'M-1.1.1', 'Safety Controller']], 'a function lists its parts, a part its whole, and each its elements');
  deepEqual(columns(3).slice(3).map((column) => column.text), ['Requirement identifier', 'Requirement designation', 'Requirement title', 'Pattern', 'Verification method', 'Requirement', 'Rationale', 'Notes'], "a requirement's row carries the requirement and every attribute of its type");
  deepEqual(cells(3, 1).slice(0, 6), ['SAF-002', 'SF-2', 'Door Interlock', 'REQ-003', 'R-1.2', 'Guard Interlocking'], 'one row per function and requirement expressing it');
  deepEqual(columns(4).slice(6).map((column) => column.text), ['Verification identifier', 'Verification designation', 'Verification title', 'Verification method', 'Responsible party', 'Verification setup', 'Verification procedure', 'Acceptance criteria', 'Notes'], "a verification's row carries the requirement it verifies, the verification and every attribute of its type but its runs");
  deepEqual(cells(4, 1).slice(3, 9), ['REQ-003', 'R-1.2', 'Guard Interlocking', 'VER-002', 'V-2', 'Interlock Test'], 'one row per function, requirement and verification');
  deepEqual([columns(5).slice(6).map((column) => [column.text, column.group]), cells(5, 1).slice(3)], [[['Date', 'Run'], ['Performed by', 'Run'], ['Result', 'Run'], ['Remarks', 'Run']], ['VER-002', 'V-2', 'Interlock Test', '2026-09-20', 'Commissioning engineer', 'Passed', 'Lock released after standstill on every attempt.']], 'the results are one row per run of a verification of the function');
  const bare = unrated();
  for (const [key, relationship] of [...bare.relationships.entries()]) if (relationship.type === 'req-expresses-saf') bare.relationships.delete(key);
  deepEqual(buildSafetyView(bare).sections.slice(3).map((section) => section.tables[0].rows), [[{ id: null, cells: columns(3).map(() => '') }], [{ id: null, cells: columns(4).map(() => '') }], [{ id: null, cells: columns(5).map(() => '') }]], 'a tab with nothing to list shows one empty row');
  deepEqual([savedPart(view, 0).filename, savedPart(view, 2).filename, savedPart(view, 2).built.sections.length], ['Safety function specification.xlsx', 'Safety function specification.xlsx', 6], 'a save takes every tab whichever is open, under the view\'s name');
  deepEqual(viewSheets(view, ratedLabel).map((sheet) => [sheet.name, sheet.rows.length, new Set(sheet.headers).size === sheet.headers.length]), [['Risk assessment', 4, true], ['Safety concept', 4, true], ['Architecture', 4, true], ['Requirements', 2, true], ['Verification', 2, true], ['Results', 2, true]], 'the workbook is the six tabs as sheets, every column name unique on its sheet');
}

// --- V-TST-212 The model workbook over the example (F-VIE-001, F-VIE-005) ---

{
  const whole = loadProject(EXAMPLE_PROJECT).model;
  const wholeLabel = (id) => entityLabel(whole.nodes.get(id));
  const view = buildModelView(whole);
  deepEqual([view.title, view.exports, view.saves], ['Model workbook', ['excel'], 'whole'], 'titled, saved as Excel alone, every tab whichever is open');
  deepEqual(view.sections.map((section) => section.name), ['Project', ...Object.keys(ENTITY_TYPES).map(listed), 'Relationships'], 'the project, a tab per entity type in metamodel order, and the relationships');
  deepEqual([listed('LEG'), listed('NTB'), listed('HAZ'), listed('CAS')], ['European legislation', 'Notified bodies', 'Single hazards', 'Conformity assessments'], 'a tab is named by its type in the plural, legislation being its own');
  const project = view.sections[0].tables[0];
  deepEqual([project.columns, project.rows[0].cells, project.rows[1].cells, project.rows.length], [['Field', 'Value'], ['Name', 'Example project'], ['Designation', { lines: ['EX-1'] }], 7], "the project as field and value, its name first, then every attribute of the project's tabs");
  deepEqual(project.rows[4].cells, ['Revisions', { lines: ['0.1, 2026-02-10, L. Berg, First draft from the design review, the elements and the hazards identified.', '0.2, 2026-03-18, L. Berg, Scenarios rated by the risk matrix, protective measures and safety functions allocated.', '1.0, 2026-05-04, M. Okafor, Released for the technical file. Requirements and verifications added, every verification run.', '1.1, 2026-09-26, M. Okafor, The protected supply moved from elimination to protection after the review of HAZ-007.', '1.2, 2026-11-01, L. Berg, The legislation, the phases and the hazards aligned with the library, and a placeholder diagram on every entity.'] }], 'the revisions a line per row, the cells parted by commas');
  const tab = (code) => view.sections.find((section) => section.name === listed(code)).tables[0];
  const columns = (code) => tab(code).columns.map(asColumn);
  const hazards = tab('HAZ');
  deepEqual(columns('HAZ').map((column) => [column.text, column.group ?? null]), [['Identifier', null], ['Filed under', null], ['Designation', 'Hazard'], ['Title', 'Hazard'], ['Description', 'Hazard'], ['Protective measures', 'Elimination'], ['Eliminated', 'Elimination'], ['Rationale', 'Elimination'], ['Notes', 'Notes'], ['Triggered by', 'Incoming'], ['Exhibits', 'Incoming'], ['Eliminates', 'Incoming'], ['Contributes to', 'Outgoing']], "a hazard's row is its identifier, where it is filed, every attribute under its tab's name, then a column per relationship label on each side, Incoming then Outgoing, named by the label alone and read from the hazard");
  deepEqual([columns('REQ').filter((column) => column.text === 'Derives from').length, columns('REQ').filter((column) => column.text === 'Decomposes into').map(columnText)], [1, ['Incoming decomposes into', 'Outgoing decomposes into']], 'a label with several far types is one column, and a label on both sides is named by its side too as the sheet names it');
  deepEqual(exportText(tab('REQ').rows.find((row) => row.id === 'REQ-004').cells[columns('REQ').findIndex((column) => column.text === 'Derives from')], wholeLabel).split('\n').map((id) => id.slice(0, 3)), ['ESR', 'HSR', 'OSR'], 'and holds the far ends of every type a line each');
  const first = hazards.rows.find((row) => row.id === 'HAZ-001').cells.map((held) => exportText(held, wholeLabel));
  deepEqual([first.slice(0, 4), first[9], first[10], first[12]], [['HAZ-001', 'ELM-005', '1.1', 'Moving objects / parts'], 'ESR-008\nESR-010', 'ELM-005', 'SCN-001'], 'an entity part of another is filed under it, and the far ends stand as identifiers a line each');
  deepEqual(hazards.rows.map((row) => row.id).slice(0, 2), ['HAZ-003', 'HAZ-007'], 'the rows in tree order, a hazard under the element that exhibits it, not in identifier order');
  const scenario = tab('SCN').rows[0].cells;
  deepEqual([exportText(scenario[1], wholeLabel), columns('SCN')[6].text, exportText(scenario[6], wholeLabel)], ['Risks and measures / Accident scenarios', 'Initial risk estimation', 'High'], 'an entity in a folder is filed under the path of names, and a rating reads as the outcome of the method in force');
  equal(columns('SCN').filter((column) => column.text === 'Initial risk estimation').length, 1, 'a rating is one column, the variant of the method in force reading it');
  equal(exportText(tab('VER').rows[0].cells[columns('VER').findIndex((column) => column.text === 'Runs')], wholeLabel), '2026-09-20, Commissioning engineer, Passed, Both stops within the response time. No restart on release.', "a verification's runs are a line per run, the cells parted by commas");
  ok(Object.keys(ENTITY_TYPES).every((code) => typeColumns(code).every((column) => column.key !== 'drawing')), 'no tab carries a drawing');
  for (const code of Object.keys(ENTITY_TYPES)) {
    const held = tab(code);
    equal(new Set(held.columns.map(columnText)).size, held.columns.length, `${code}: no two columns share a full name`);
    const outgoing = new Set(Object.values(RELATIONSHIP_TYPES).filter((type) => type.source === code).map((type) => type.label)).size;
    const incoming = new Set(Object.values(RELATIONSHIP_TYPES).filter((type) => type.target === code).map((type) => type.label)).size;
    equal(held.columns.map(asColumn).filter((column) => column.group === 'Outgoing' || column.group === 'Incoming').length, outgoing + incoming, `${code}: a column per relationship label on each side`);
    ok(held.rows.length > 0 && held.rows.every((row) => row.cells.length === held.columns.length), `${code}: every row fills every column`);
  }
  const ids = view.sections.slice(1, -1).flatMap((section) => section.tables[0].rows.map((row) => row.id)).filter(Boolean);
  equal(ids.length, [...whole.nodes.values()].filter((node) => node.kind === 'entity').length, 'every entity of the model is on one tab');
  const relationships = view.sections.at(-1).tables[0];
  deepEqual([relationships.columns.map(asColumn).map((column) => column.text), relationships.rows.length, relationships.rows[0].cells.map((held) => exportText(held, wholeLabel))], [['Source', 'Relationship', 'Target'], whole.relationships.size, ['ELM-001', 'decomposes into', 'ELM-002']], 'the relationships one row each, source, label and target, in the order the model holds them');
  deepEqual([savedPart(view, 5).filename, savedPart(view, 5).built.sections.length], ['Model workbook.xlsx', 20], 'a save takes every tab whichever is open');
  ok(viewSheets(view, wholeLabel).every((sheet) => new Set(sheet.headers).size === sheet.headers.length), 'every sheet of the workbook has unique column names');
}

// --- V-TST-174 A section name is trimmed without backtracking (N-SEC-011) ---

{
  const view = { id: 'v', title: 'View', sections: [{ name: 'All', tables: [] }, { name: `${' '.repeat(100000)}(1x`, tables: [] }] };
  const started = Date.now();
  const part = savedPart(view, 1, 'md');
  ok(Date.now() - started < 200, 'a section name of a hundred thousand spaces is named in no time');
  ok(part.filename.endsWith('(1x.md'), 'and the count is trimmed only when it closes');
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
