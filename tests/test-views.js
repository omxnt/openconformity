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
import { ATTRIBUTES } from '../app/modules/attributes.js';
import { asColumn, columnText, cellText, exportText, viewSheets, savedPart, sectionMarkdown, sortRows, groupEdges, savedLine } from '../app/modules/views.js';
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

deepEqual(VIEWS.map((view) => [view.id, view.name, typeof view.build]), [['risk', 'Risk assessment report', 'function'], ['safety', 'Safety function specification', 'function']], 'the risk assessment, then the safety function specification, each built by a function of the model');
equal(RISK_VIEW.build, buildRiskView, 'registered under its builder');

// --- V-TST-159 The risk assessment over the example (F-VIE-001, F-VIE-003) ---

/** The index of a column by its text and, where it has one, its group. */
const at = (columns, name, group = null) => columns.map(asColumn).findIndex((column) => column.text === name && (column.group ?? null) === group);

{
  const view = buildRiskView(model);
  equal(view.title, 'Risk assessment report', 'titled, which names the saved file');
  deepEqual(
    view.sections.map((section) => [section.name, section.tables[0].rows.length]),
    [['All scenarios (4)', 4], ['[L-1] Installation (0)', 0], ['[L-2] Operation (1)', 1], ['[L-3] Maintenance (3)', 3], ['[L-4] Decommissioning (0)', 0]],
    'every scenario on the first tab, then each phase holding the scenarios its tasks give rise to, each tab counting its rows in its name'
  );
  ok(view.sections.every((section) => !('lead' in section)), 'and no text above a table, the tab naming what it holds');
  const columns = view.sections[0].tables[0].columns.map(asColumn);
  deepEqual(
    columns.map((column) => [column.text, column.group ?? null]),
    [
      ['Accident scenario', 'Accident scenario'], ['Hazardous event', 'Accident scenario'], ['Potential consequence', 'Accident scenario'],
      ['Single hazards', 'Hazardous situation'], ['System actors', 'Hazardous situation'], ['System tasks', 'Hazardous situation'],
      ['Rating', 'Initial risk estimation'],
      ['Protective measures', 'Risk reduction'],
      ['Rating', 'Residual risk estimation'],
      ['Notes', null],
    ],
    'the order the assessment is made in, and only what relates to the scenario directly: the scenario with its event and consequence, its hazardous situation walked from the links, the ratings around the measures reducing its risk; each related column named for its type; with no scenario rated, each rating is one column under its group'
  );
  const row = view.sections[0].tables[0].rows[0];
  equal(row.id, 'SCN-001', 'a row is about its scenario');
  const cell = (name, group = null) => row.cells[at(columns, name, group)];
  deepEqual(cell('Accident scenario', 'Accident scenario'), { entities: ['SCN-001'] }, 'and opens on the scenario itself');
  deepEqual(cell('Single hazards', 'Hazardous situation'), { entities: ['HAZ-001'] }, 'then the hazards contributing to it');
  deepEqual(cell('System actors', 'Hazardous situation'), { entities: ['ACT-001'] }, 'the actors exposed in it');
  deepEqual(cell('System tasks', 'Hazardous situation'), { entities: ['TSK-002'] }, 'the tasks giving rise to it');
  deepEqual([cell('Hazardous event', 'Accident scenario'), cell('Potential consequence', 'Accident scenario')].map((held) => held.lines.length > 0 && held.lines.every((line) => typeof line === 'string')), [true, true], "the scenario's event and consequence as lines of its own text");
  equal(cell('Hazardous event', 'Accident scenario').lines.join('\n'), model.nodes.get('SCN-001').attributes.hazardousEvent.trim(), 'as the scenario holds it');
  deepEqual(cell('Rating', 'Initial risk estimation'), '', 'an unrated initial risk, typed since the example chooses no method, and empty');
  deepEqual(cell('Protective measures', 'Risk reduction'), { entities: ['PRM-001', 'PRM-002', 'PRM-003'] }, 'the measures reducing its risk');
  equal(columns.some((column) => column.text === 'Safety functions'), false, 'and no safety function, which relates to the scenario only through a measure');
  deepEqual(cell('Rating', 'Residual risk estimation'), { lines: ['', model.nodes.get('SCN-001').attributes.evaluation.trim()] }, 'an unrated residual risk likewise, with the evaluation of it beneath');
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
  const initial = at(columns, 'Severity', 'Initial risk estimation');
  deepEqual(
    columns.slice(initial, initial + 5).map((column) => [column.text, column.group, column.narrow === true]),
    [
      ['Severity', 'Initial risk estimation', true],
      ['Exposure', 'Initial risk estimation', true],
      ['Occurrence', 'Initial risk estimation', true],
      ['Avoidance', 'Initial risk estimation', true],
      ['Rating', 'Initial risk estimation', true],
    ],
    "under the project's method, one column per parameter headed by its name, then the rating, and no column for a rationale"
  );
  const first = view.sections[0].tables[0].rows[0].cells;
  deepEqual(first.slice(initial, initial + 4).map((held) => held.code), ['S2', 'F2', 'O3', 'A2'], 'the codes stand in their columns');
  deepEqual([first[initial].title, first[initial].note], ['Severity: S2', 'Amputation is credible at the tool'], 'each with its parameter and value behind it, and the rationale given for it beneath');
  deepEqual([first[initial + 1].title, first[initial + 1].note], ['Exposure: F2', ''], 'and no note where no rationale is given');
  equal(first[initial + 4].outcome.outcome, 'RI 6 (highest)', 'and the rating it comes to');
  equal(first[initial + 4].outcome.tone, 'high', 'with its tone');
  equal(first[at(columns, 'Rating', 'Residual risk estimation')].outcome.outcome, 'RI 2 (lowest)', 'the residual likewise');
  equal(first[at(columns, 'Rating', 'Residual risk estimation')].note, 'Acceptable.', 'with the risk evaluation beneath it');
  const second = view.sections[0].tables[0].rows[1].cells;
  deepEqual(second.slice(initial, initial + 4), [{ code: '', title: '', note: '' }, { code: '', title: '', note: '' }, { code: '', title: '', note: '' }, { code: '', title: '', note: '' }], 'an unrated scenario shows empty cells under the same columns');
  equal(second[initial + 4].outcome.outcome, null, 'and no outcome');
  deepEqual(ratingColumns('Initial risk estimation', 'No such method'), [{ text: 'Rating', group: 'Initial risk estimation', narrow: true }], 'an unknown method gives the rating column alone');
  deepEqual(ratingColumns('Initial risk estimation', 'Risk matrix (ISO/TR 14121-2:2012, 6.2.2)').map((column) => column.text), ['Severity', 'Probability', 'Rating'], 'each method heads its columns by the names of its parameters');
  deepEqual(ratingCells(rated.nodes.get('SCN-001'), 'Initial risk estimation', 'No such method'), [{ outcome: null }], 'and an empty outcome');
  deepEqual(ratingColumns('Initial risk estimation', ''), [{ text: 'Rating', group: 'Initial risk estimation' }], 'with no method chosen the typed rating is one column, wide enough for words');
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
equal(cellText({ entities: ['SCN-001', 'HAZ-001'] }, labelOf), 'SCN-001 [S-1] Contact with Moving Parts; HAZ-001 [H-1] Moving Parts', 'entities read as identifier and label');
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
  equal(exportText({ entities: ['SCN-001', 'HAZ-001'] }, labelOf), 'SCN-001 [S-1] Contact with Moving Parts\nHAZ-001 [H-1] Moving Parts', 'entities on lines of their own');
  equal(exportText({ code: 'Serious', title: 'Severity: Serious', note: 'An injury that does not heal.' }, labelOf), 'Serious: An injury that does not heal.', 'a rating value followed by its rationale');
  equal(exportText({ outcome: { outcome: 'Low', tone: 'low', parameters: [] }, note: 'Acceptable.' }, labelOf), 'Low: Acceptable.', 'a rating followed by the evaluation');
  equal(exportText({ code: 'Serious', title: '', note: '' }, labelOf), 'Serious', 'a value alone where no text is given');
  equal(exportText({ outcome: null, note: '' }, labelOf), '', 'an unrated one empty');
  equal(exportText({ lines: ['Crushing.', ''] }, labelOf), 'Crushing.', 'text as written');
  const sheets = viewSheets(buildRiskView(model), labelOf);
  deepEqual(sheets.map((sheet) => [sheet.name, sheet.rows.length]), [['All scenarios (4)', 4], ['[L-1] Installation (0)', 0], ['[L-2] Operation (1)', 1], ['[L-3] Maintenance (3)', 3], ['[L-4] Decommissioning (0)', 0]], 'a sheet per tab, named as the tab');
  deepEqual([sheets[0].groups.slice(0, 4), sheets[0].headers.slice(0, 4)], [['Accident scenario', 'Accident scenario', 'Accident scenario', 'Hazardous situation'], ['Accident scenario', 'Hazardous event', 'Potential consequence', 'Single hazards']], 'with the groups and the column names');
  equal(sheets[0].rows[0][0].text, 'SCN-001 [S-1] Contact with Moving Parts', 'and each cell as the exports write it');
  const view = buildRiskView(model);
  const whole = savedPart(view, 0);
  deepEqual([whole.filename, whole.built.sections.length], ['Risk assessment report.xlsx', 5], 'saved from the first tab, which holds every row, the whole view goes, every tab a sheet');
  const phase = savedPart(view, 3);
  deepEqual([phase.filename, phase.built.sections.map((section) => section.name)], ['Risk assessment report - [L-3] Maintenance.xlsx', ['[L-3] Maintenance (3)']], 'saved from another tab, that tab alone, the file named for it');
}

// --- V-TST-163 The safety function specification over the example (F-VIE-001, F-VIE-004) ---

{
  const rated = loadProject(EXAMPLE_PROJECT).model;
  const ratedLabel = (id) => entityLabel(rated.nodes.get(id));
  const view = buildSafetyView(rated);
  deepEqual([view.title, view.exports], ['Safety function specification', ['markdown']], 'titled, and saved as Markdown alone');
  deepEqual(view.sections.map((section) => section.name), ['[SF-1] Emergency Stop', '[SF-2] Door Interlock', '[SF-2.1] Position Detection', '[SF-2.2] Safe Torque Off'], 'a tab per function, a function followed by those it decomposes into');
  const heads = (tables) => tables.filter((table) => table.heading).map((table) => [table.chapter ?? '', table.heading]);
  deepEqual([heads(view.sections[0].tables), heads(view.sections[1].tables)], [[['', 'SAF-001']], [['', 'SAF-002']]], "a function's tab holds it alone, under its own heading and no chapter number");
  const outline = (tables) => tables.map((table) => [table.number ?? '', table.caption ?? '', table.subnumber ?? '', table.subcaption ?? '']);
  const saf2 = view.sections[1].tables;
  deepEqual(
    outline(saf2),
    [
      ['1', 'Risk assessment', '1.1', 'Single hazards'], ['', '', '1.2', 'Accident scenarios'], ['', '', '1.3', 'Protective measures'],
      ['2', 'Safety concept', '2.1', 'Description'], ['', '', '2.2', 'Behaviour'], ['', '', '2.3', 'Characteristics'], ['', '', '2.4', 'Fault handling'], ['', '', '2.5', 'Diagram'], ['', '', '2.6', 'Notes'],
      ['3', 'Architecture', '3.1', 'Part of'], ['', '', '3.2', 'Decomposes into'], ['', '', '3.3', 'Allocated to'],
      ['4', 'Requirements', '4.1', 'REQ-003 [R-1.2] Guard Interlocking'],
      ['5', 'Verification', '5.1', 'VER-002 [V-2] Interlock Test'],
      ['6', 'Results', '6.1', 'VER-002 [V-2] Interlock Test'],
    ],
    'six chapters, each table numbered within its chapter, a subsection per requirement, per verification and per set of runs'
  );

  const columns = (table) => table.columns.map(asColumn).map(columnText);
  const cells = (table, i = 0) => table.rows[i].cells.map((held) => exportText(held, ratedLabel));
  deepEqual([columns(saf2[0]), cells(saf2[0])], [['Identifier', 'Designation', 'Title'], ['HAZ-001', 'H-1', 'Moving Parts']], 'a hazard of a scenario the realised measure reduces, as a row of identifier, designation and title');
  deepEqual([cells(saf2[1]), cells(saf2[2])], [['SCN-001', 'S-1', 'Contact with Moving Parts'], ['PRM-002', 'PM-2', 'Interlocked Guard']], 'the scenario the measure reduces and the measure the function realises, likewise');
  deepEqual([saf2[3].prose, saf2[4].columns, cells(saf2[4]), saf2[8].prose], [rated.nodes.get('SAF-002').attributes.description, ['Field', 'Value'], ['Priority', 'Second to the emergency stop.'], rated.nodes.get('SAF-002').attributes.notes], 'the concept is the description, the tabs as field and value, and the notes');
  const characteristics = saf2[5].rows.map((row) => row.cells[0]);
  equal(characteristics.slice(0, 2).join(', '), 'Functional safety standard, Required integrity level', 'the required integrity level stands right after the standard it follows');
  equal(characteristics.filter((name) => name === 'Required integrity level').length, 1, 'once, the variant of the standard in force');
  const group = ATTRIBUTES.SAF.groups.find((held) => held.name === 'Characteristics');
  deepEqual([specifiedFields(group, { standard: 'EN IEC 62061:2021' })[1].key, specifiedFields(group, {})[1].key], ['sil', 'ownLevel'], 'under the other standard the level in SIL, under none the level typed');
  deepEqual(saf2[7].figure, { id: 'SAF-002', drawing: rated.nodes.get('SAF-002').attributes.drawing.trim() }, 'the diagram is the drawing the function holds, once it passes the check');
  const bare = unrated();
  delete bare.nodes.get('SAF-001').attributes.drawing;
  equal(buildSafetyView(bare).sections[0].tables[7].figure, null, 'and nothing where it holds none');
  deepEqual([columns(saf2[9]), cells(saf2[9]), cells(saf2[10]), cells(saf2[10], 1)], [['Identifier', 'Designation', 'Title'], ['', '', ''], ['SAF-003', 'SF-2.1', 'Position Detection'], ['SAF-004', 'SF-2.2', 'Safe Torque Off']], 'a function in the architecture is a row of identifier, designation and title, one empty row where there is none');
  deepEqual(cells(view.sections[2].tables[9]).slice(0, 2), ['SAF-002', 'SF-2'], 'and a part names the function it is part of');
  deepEqual([columns(saf2[11]), cells(saf2[11])], [['Identifier', 'Designation', 'Title'], ['ELM-003', 'M-1.1.1', 'Safety Controller']], "an element's row likewise, the element's own place holding the rest");
  const fields = (table) => table.rows.map((row) => row.cells[0]);
  deepEqual([columns(saf2[12]), fields(saf2[12])], [['Field', 'Value'], ['Type', 'Verification method', 'Requirement', 'Rationale', 'Notes']], "a requirement is a subsection of field and value over every attribute of its type but the designation and the title its heading carries");
  deepEqual(fields(saf2[13]), ['Verifies', 'Verification method', 'Responsible party', 'Verification setup', 'Verification procedure', 'Acceptance criteria', 'Notes'], "a verification likewise, naming the requirement it verifies first, its runs left to the results");
  deepEqual([cells(saf2[12], 2), cells(saf2[13], 0)], [['Requirement', 'While the drives can move, the machine shall keep the guard door locked closed.'], ['Verifies', 'REQ-003 [R-1.2] Guard Interlocking']], 'the requirement expressing the function and the verification verifying it');
  deepEqual([columns(saf2[14]), cells(saf2[14])], [['Date', 'By', 'Result', 'Remarks'], ['2026-09-20', 'Commissioning engineer', 'Passed', 'Lock released after standstill on every attempt.']], "the results are the verification's runs, one row each");
  const saf21 = view.sections[2].tables;
  deepEqual([cells(saf21[0]), outline(saf21).slice(-3), saf21.slice(-3).every((table) => 'prose' in table)], [['', '', ''], [['4', 'Requirements', '', ''], ['5', 'Verification', '', ''], ['6', 'Results', '', '']], true], 'a part realising nothing shows empty rows, and no requirement gives the last three chapters a dash each');
  ok(saf2.every((table) => 'figure' in table || 'prose' in table || table.sortable === false) && saf2.filter((table) => table.spec).length === 5, 'no table sorts, and the field and value tables alone read as forms');

  const saved = sectionMarkdown(view, view.sections[1], ratedLabel, 'Example project, saved 27 September 2026');
  ok(saved.text.startsWith('# Safety function specification\n\nExample project, saved 27 September 2026\n\n## Contents\n\n1. [1 Risk assessment](#1-risk-assessment)\n   1. [1.1 Single hazards](#11-single-hazards)\n   2. [1.2 Accident scenarios](#12-accident-scenarios)\n   3. [1.3 Protective measures](#13-protective-measures)\n2. [2 Safety concept](#2-safety-concept)\n'), 'the Markdown opens on the view, the line under it, and a contents list of the six chapters with their tables');
  ok(saved.text.includes('6. [6 Results](#6-results)\n   1. [6.1 VER-002 V-2 Interlock Test](#61-ver-002-v-2-interlock-test)\n\n## SAF-002 \\[SF-2\\] Door Interlock\n\n### 1 Risk assessment\n\n#### 1.1 Single hazards\n\n| Identifier | Designation | Title |'), 'then the function as the one chapter, its chapters and tables numbered beneath it');
  ok(saved.text.includes('#### 2.5 Diagram\n\n![Diagram of SAF-002 SF-2 Door Interlock](diagrams/SAF-002.svg)'), 'the diagram as an image linked to its file');
  deepEqual(saved.diagrams.map((file) => file.name), ['diagrams/SAF-002.svg'], "which comes with the text, the function's alone");
  deepEqual([savedPart(view, 0, 'md').filename, savedPart(view, 2, 'md').filename], ['Safety function specification.md', 'Safety function specification - [SF-2.1] Position Detection.md'], 'saved under the view\'s name from the first tab, and the function\'s from another');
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

summary('test-views');
