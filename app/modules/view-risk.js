/**
 * The risk assessment as a view: one row per accident scenario, read
 * in the order the assessment is made, and holding only what relates to
 * the scenario directly. The scenario first as the row's subject, its
 * identifier, designation and title, its hazardous event and potential
 * consequence, then the hazards, actors and tasks it is related to,
 * each as its identifiers, designations and titles, its
 * initial rating, the protective measures reducing its risk and the
 * safety functions realising them, its residual rating, and its risk
 * evaluation and notes last as its conclusion. Each rating parameter has its
 * rationale in the column beside it under the rating's name. Every
 * group stands alone, so the head is two rows. Every column is named
 * in full, Hazard identifier, Initial severity, so no two columns
 * share a name and a sheet made into a table keeps them. One tab for all
 * scenarios and one per phase its tasks occur during, each counting its
 * rows in its name. A pure function of the model, returning the description
 * views.js renders and exports: a title and sections, each a name and
 * tables of columns and rows.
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
  if (isTyped(group)) return [{ text: `${prefix} rating`, group: name }];
  const parameters = group ? parametersOf(group) : [];
  return [
    ...parameters.flatMap((definition) => [
      { text: `${prefix} ${definition.name.toLowerCase()}`, group: name, narrow: true },
      { text: `${prefix} ${definition.name.toLowerCase()} rationale`, group: name },
    ]),
    { text: `${prefix} rating`, group: name, narrow: true },
  ];
}

/**
 * A scenario's cells under those columns: each parameter's code with
 * its name and value behind it, the rationale given for it in the
 * column beside, and the outcome, empty where the scenario is not
 * rated.
 * @param {import('./model.js').Entity} scenario
 * @param {string} name
 * @param {string} method
 */
export function ratingCells(scenario, name, method) {
  const group = ratingGroup(name, method);
  if (!group) return [{ outcome: null }];
  if (isTyped(group)) return [(scenario.attributes[group.attributes[0].key] ?? '').trim()];
  const view = ratingView(group.attributes, scenario.attributes);
  return [
    ...parametersOf(group).flatMap((definition, i) => [
      {
        code: view.parameters[i].code,
        title: view.parameters[i].value ? `${view.parameters[i].name}: ${view.parameters[i].value}` : '',
      },
      { lines: view.parameters[i].value && view.parameters[i].rationale ? view.parameters[i].rationale.trim().split('\n') : [''] },
    ]),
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
  const phases = entities('PHS');
  const method = model.attributes.estimationMethod ?? '';
  const phasesOf = (scenario) => through(related(scenario.id, 'tsk-gives-rise-to-scn'), 'tsk-occurs-during-phs');

  /** The last word of a type's name, which qualifies a column's name: Hazard identifier. */
  const word = (code) => ENTITY_TYPES[code].name.split(' ').at(-1);
  /** The three columns an entity takes under a group: its identifier, designation and title, each named in full. */
  const named3 = (code, group) => [
    { text: `${word(code)} identifier`, group, narrow: true },
    { text: `${word(code)} designation`, group, narrow: true },
    { text: `${word(code)} title`, group },
  ];
  const listed3 = (code) => named3(code, listed(code));
  const columns = [
    ...named3('SCN', 'Accident scenario'),
    { text: 'Hazardous event', group: 'Accident scenario' },
    { text: 'Potential consequence', group: 'Accident scenario' },
    ...listed3('HAZ'),
    ...listed3('ACT'),
    ...listed3('TSK'),
    ...ratingColumns('Initial risk estimation', method),
    ...listed3('PRM'),
    ...listed3('SAF'),
    ...ratingColumns('Residual risk estimation', method),
    { text: 'Risk evaluation', group: 'Conclusion' },
    { text: 'Notes', group: 'Conclusion' },
  ];


  /** A list of related entities as its three cells, the identifiers, the designations and the titles, one per line each. */
  const listedCells = (ids) => {
    const field = (key) => ({ lines: ids.length === 0 ? [''] : ids.map((id) => (/** @type {import('./model.js').Entity|undefined} */ (model.nodes.get(id))?.attributes[key] ?? '').trim()) });
    return [{ identifiers: ids }, field('reference'), field('title')];
  };
  const row = (scenario) => {
    return {
      id: scenario.id,
      cells: [
        { identifier: scenario.id },
        (scenario.attributes.reference ?? '').trim(),
        (scenario.attributes.title ?? '').trim(),
        prose(scenario, 'hazardousEvent'),
        prose(scenario, 'consequence'),
        ...listedCells(related(scenario.id, 'haz-contributes-to-scn')),
        ...listedCells(related(scenario.id, 'act-exposed-in-scn')),
        ...listedCells(related(scenario.id, 'tsk-gives-rise-to-scn')),
        ...ratingCells(scenario, 'Initial risk estimation', method),
        ...listedCells(related(scenario.id, 'prm-reduces-risk-of-scn')),
        ...listedCells(through(related(scenario.id, 'prm-reduces-risk-of-scn'), 'saf-realises-prm')),
        ...ratingCells(scenario, 'Residual risk estimation', method),
        prose(scenario, 'evaluation'),
        prose(scenario, 'notes'),
      ],
    };
  };

  const table = (held) => ({ columns, rows: held.map(row) });
  const named = (name, held) => `${name} (${held.length})`;
  const sections = [
    {
      name: named('All scenarios', scenarios),
      tables: [table(scenarios)],
    },
  ];
  for (const phase of phases) {
    const held = scenarios.filter((scenario) => phasesOf(scenario).includes(phase.id));
    sections.push({
      name: named((/** @type {import('./model.js').Entity} */ (phase).attributes.title ?? '').trim() || phase.id, held),
      tables: [table(held)],
    });
  }
  const unplaced = scenarios.filter((scenario) => phasesOf(scenario).length === 0);
  if (unplaced.length > 0) {
    sections.push({
      name: named('No phase', unplaced),
      tables: [table(unplaced)],
    });
  }
  return { id: 'risk', title: 'Risk assessment report', exports: ['excel'], sections };
}

export const RISK_VIEW = { id: 'risk', name: 'Risk assessment report', build: buildRiskView };
