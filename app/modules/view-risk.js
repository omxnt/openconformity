/**
 * The risk assessment as a view: the project and its revisions, then
 * every accident scenario on one tab and a tab per system phase holding
 * the scenarios whose tasks occur during it, each tab counting its rows
 * in its name, one row per accident scenario, read in the order the
 * assessment is made, and holding only what relates to the scenario directly. The
 * scenario first as the row's subject, its identifier, designation and
 * title, its hazardous event and potential consequence, then under
 * Hazardous situation the hazards, actors and tasks it is related to and
 * the phases those tasks occur during, its initial rating, under Risk
 * reduction the protective measures reducing its risk, the safety
 * functions realising them, the system requirements expressing either
 * and the system verifications verifying those, its residual rating, and its risk evaluation
 * and notes last as its conclusion. A related list is one column per
 * type, each entity a line of its glyph and identifier, the label on
 * hover, and in the file the identifier and label. Each rating
 * parameter has its rationale in the column beside it under the
 * rating's name. The head is two rows. No two columns share a name, so
 * a sheet made into a table keeps them. The view sets its own widths in
 * ems where its columns hold less than their kind allows for. A pure function of the
 * model, returning the description views.js renders and exports: a
 * title and sections, each a name and tables of columns and rows.
 *
 * A column is a name or an object with a text, an optional group whose
 * name stands over consecutive columns sharing it, an optional title
 * behind a short text, and narrow where the cell holds a code. A row is
 * the entity it is about and its cells. A cell is text, `{ lines }` of
 * text, `{ identifier }` or `{ identifiers }` by id, `{ code, title }`
 * for a rating parameter, or `{ outcome }` holding the rating view or
 * null.
 */

import { ATTRIBUTES, isParameter } from './attributes.js';
import { ENTITY_TYPES } from './metamodel.js';
import { relatedIds } from './queries.js';
import { ratingView } from './fields.js';
import { projectSections } from './view-project.js';

/** Whether a name is a rating's, one of the groups that vary with the estimation method. */
export const isRating = (name) => ATTRIBUTES.SCN.groups.flatMap((group) => group.groups ?? []).some((group) => group.name === name && group.when?.key === 'estimationMethod');

/** The rating group of a name under an estimation method, or undefined. */
function ratingGroup(name, method) {
  return ATTRIBUTES.SCN.groups
    .flatMap((group) => group.groups ?? [])
    .find((group) => group.name === name && group.when?.key === 'estimationMethod' && group.when.value === method);
}

const parametersOf = (group) => group.attributes.filter(isParameter);

/** Whether a rating group is typed rather than read: it closes on no computed attribute. */
const isTyped = (group) => group !== undefined && !group.attributes.some((definition) => definition.kind === 'computed');

/**
 * The columns a rating takes under a method, all under the rating's
 * name: per parameter its value headed by its name and its rationale
 * beside it, then the rating it comes to, each named in full by the
 * rating's first word. Under no method, the typed
 * rating as one column; under an unknown one, the rating alone.
 * @param {string} name  the rating group's name
 * @param {string} method
 */
export function ratingColumns(name, method) {
  const group = ratingGroup(name, method);
  const prefix = name.split(' ')[0];
  if (isTyped(group)) return [{ text: `${prefix} rating`, group: name, width: 'tag' }];
  const parameters = group ? parametersOf(group) : [];
  return [
    ...parameters.flatMap((definition) => [
      { text: `${prefix} ${definition.name.toLowerCase()}`, group: name, narrow: true, width: 'tag' },
      { text: `${prefix} ${definition.name.toLowerCase()} rationale`, group: name, width: 'prose' },
    ]),
    { text: `${prefix} rating`, group: name, narrow: true, width: 'tag' },
  ];
}

/**
 * A scenario's cells under those columns: each parameter's code with
 * its name, value and rationale for the tag's tooltip, the rationale
 * given for it in the column beside as well, and the outcome, empty where the scenario is
 * not rated.
 * @param {import('./model.js').Entity} scenario
 * @param {string} name
 * @param {string} method
 * @param {boolean} [stored]  each parameter as the value stored, and every rationale stored, as the model workbook holds them, where the report shows codes
 */
export function ratingCells(scenario, name, method, stored = false) {
  const group = ratingGroup(name, method);
  if (!group) return [{ outcome: null }];
  if (isTyped(group)) return [(scenario.attributes[group.attributes[0].key] ?? '').trim()];
  const view = ratingView(group.attributes, scenario.attributes);
  return [
    ...parametersOf(group).flatMap((definition, i) => {
      const { name: parameter, value, code, rationale } = view.parameters[i];
      if (stored) return [definition.kind === 'choice' ? { choice: value } : value, { lines: rationale ? rationale.split('\n') : [''] }];
      return [{ code, name: parameter, value, rationale: value ? rationale : '' }, { lines: value && rationale ? rationale.split('\n') : [''] }];
    }),
    { outcome: view },
  ];
}

/**
 * A scenario's own text as lines, one dash where it holds none.
 * @param {import('./model.js').Entity} scenario
 * @param {string} key
 */
const prose = (scenario, key) => {
  const text = (scenario.attributes[key] ?? '').trim();
  return { lines: text === '' ? [''] : text.split('\n') };
};

/**
 * @param {import('./model.js').Model} model
 */
export function buildRiskView(model) {
  const entities = (code) =>
    [...model.nodes.values()].filter((node) => node.kind === 'entity' && node.type === code).sort((a, b) => a.id.localeCompare(b.id));
  const related = (id, type) => relatedIds(model, id, type);
  const through = (ids, type) => [...new Set(ids.flatMap((id) => related(id, type)))].sort();
  const listed = (code) => `${ENTITY_TYPES[code].name[0]}${ENTITY_TYPES[code].name.slice(1).toLowerCase()}s`;

  const scenarios = entities('SCN');
  const method = model.attributes.estimationMethod ?? '';
  const phasesOf = (scenario) => through(related(scenario.id, 'tsk-gives-rise-to-scn'), 'tsk-occurs-during-phs');

  /** A related list as one column named by its type, under a group, each entity its glyph and identifier, the label on hover. */
  const list = (code, group) => ({ text: listed(code), group, width: LIST });
  /** This view's widths in ems, each the room its content takes on the example: a list 11, an identifier beside its glyph, the title 16, the consequence 15, a sentence that runs on 24, the notes 30, and a column's name never wraps, widening its column past that where it must, so the table is as compact as its names and content allow. */
  const LIST = 11;
  const SENTENCE = 24;
  const sentence = (held) => (held.width === 'prose' ? { ...held, width: SENTENCE } : held);
  const columns = [
    { text: 'Identifier', group: 'Accident scenario', narrow: true, width: 'identifier' },
    { text: 'Designation', group: 'Accident scenario', narrow: true, width: 'designation' },
    { text: 'Title', group: 'Accident scenario', width: 16 },
    { text: 'Hazardous event', group: 'Accident scenario', width: SENTENCE },
    { text: 'Potential consequence', group: 'Accident scenario', width: 15 },
    list('HAZ', 'Hazardous situation'),
    list('ACT', 'Hazardous situation'),
    list('TSK', 'Hazardous situation'),
    list('PHS', 'Hazardous situation'),
    ...ratingColumns('Initial risk estimation', method).map(sentence),
    list('PRM', 'Risk reduction'),
    list('SAF', 'Risk reduction'),
    list('REQ', 'Risk reduction'),
    list('VER', 'Risk reduction'),
    ...ratingColumns('Residual risk estimation', method).map(sentence),
    { text: 'Risk evaluation', group: 'Conclusion', width: SENTENCE },
    { text: 'Notes', group: 'Conclusion', width: 30 },
  ];

  const row = (scenario) => {
    const measures = related(scenario.id, 'prm-reduces-risk-of-scn');
    const functions = through(measures, 'saf-realises-prm');
    const requirements = [...new Set([...through(measures, 'req-expresses-prm'), ...through(functions, 'req-expresses-saf')])].sort();
    return {
      id: scenario.id,
      cells: [
        { identifier: scenario.id },
        (scenario.attributes.reference ?? '').trim(),
        (scenario.attributes.title ?? '').trim(),
        prose(scenario, 'hazardousEvent'),
        prose(scenario, 'consequence'),
        { entities: related(scenario.id, 'haz-contributes-to-scn') },
        { entities: related(scenario.id, 'act-exposed-in-scn') },
        { entities: related(scenario.id, 'tsk-gives-rise-to-scn') },
        { entities: phasesOf(scenario) },
        ...ratingCells(scenario, 'Initial risk estimation', method),
        { entities: measures },
        { entities: functions },
        { entities: requirements },
        { entities: through(requirements, 'ver-verifies-req') },
        ...ratingCells(scenario, 'Residual risk estimation', method),
        prose(scenario, 'evaluation'),
        prose(scenario, 'notes'),
      ],
    };
  };

  /** A tab of scenarios, fitted, counting its rows in its name. */
  const tab = (name, held) => ({ name: `${name} (${held.length})`, tables: [{ fit: true, columns, rows: held.map(row) }] });
  const phases = entities('PHS');
  const unplaced = scenarios.filter((scenario) => phasesOf(scenario).length === 0);
  const sections = [
    ...projectSections(model),
    tab('All scenarios', scenarios),
    ...phases.map((phase) => tab((/** @type {import('./model.js').Entity} */ (phase).attributes.title ?? '').trim() || phase.id, scenarios.filter((scenario) => phasesOf(scenario).includes(phase.id)))),
    ...(unplaced.length > 0 ? [tab('No phase', unplaced)] : []),
  ];
  return { id: 'risk', title: 'Risk assessment report', exports: ['excel'], saves: /** @type {const} */ ('whole'), sections };
}

export const RISK_VIEW = { id: 'risk', name: 'Risk assessment report', build: buildRiskView };
