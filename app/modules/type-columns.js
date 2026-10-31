/**
 * A type's attributes as the columns of a row about one of its entities,
 * read from the definitions so a field added to a type appears in every
 * view that lists the type without a change to the view. Every attribute
 * in the editor's order but a drawing, each under the name of the tab it
 * stands on, a name shared by variant groups once, read as the variant
 * in force under the project's choice, a rating as its outcome, a single
 * field as its value, and a table as a line per row.
 */

import { ATTRIBUTES, groupShown, isOutcome } from './attributes.js';
import { ENTITY_TYPES } from './metamodel.js';
import { setValues, tableRows, ratingView } from './fields.js';

/**
 * A field's value as a cell: text as its lines, a choice as its tag, a
 * set as its tags, a record as its entities, a table as a line per row
 * with its cells parted by commas, nothing as nothing.
 * @param {{ kind: string, values?: string[], columns?: Array<{ key: string }> }} definition  the definition, or its kind alone
 * @param {string|undefined} value
 */
export function valueCell(definition, value) {
  const text = String(value ?? '').trim();
  if (definition.kind === 'choice') return { choice: text };
  if (definition.kind === 'set') return { choices: setValues(definition, text) };
  if (definition.kind === 'entities') return { entities: text === '' ? [] : text.split(';').map((id) => id.trim()).filter(Boolean) };
  if (definition.kind === 'table') {
    const rows = tableRows(definition, text).map((row) => row.filter((cell) => cell !== '').join(', '));
    return { lines: rows.length === 0 ? [''] : rows };
  }
  return { lines: text === '' ? [''] : text.split('\n') };
}

/**
 * @typedef {Object} TypeColumn
 * @property {string} key  the attribute's key, or the variant group's name where several variants share the column
 * @property {string} name  the attribute's name
 * @property {string} tab  the tab it stands on
 * @property {(values: Object<string, string>) => *} cell  the cell for an entity's values, the project's beneath them
 */

/**
 * @param {string} code
 * @returns {TypeColumn[]}
 */
export function typeColumns(code) {
  const type = ATTRIBUTES[code];
  const first = ENTITY_TYPES[code].name.split(' ').at(-1);
  /** @type {TypeColumn[]} */
  const columns = [];
  const field = (definition, tab) => {
    if (definition.kind === 'drawing') return;
    columns.push({ key: definition.key, name: definition.name, tab, cell: (values) => valueCell(definition, values[definition.key]) });
  };
  const variants = new Map();
  const variant = (sub, tab) => {
    if (variants.has(sub.name)) {
      variants.get(sub.name).push(sub);
      return;
    }
    const held = [sub];
    variants.set(sub.name, held);
    columns.push({
      key: sub.name,
      name: sub.name,
      tab,
      cell: (values) => {
        const shown = held.find((candidate) => groupShown(candidate, values));
        if (!shown) return { lines: [''] };
        if (shown.attributes.some(isOutcome)) return { outcome: ratingView(shown.attributes, values) };
        return valueCell(shown.attributes[0], values[shown.attributes[0].key]);
      },
    });
  };
  const group = (held, tab) => {
    held.attributes.forEach((definition) => field(definition, tab));
    for (const sub of held.groups ?? []) {
      if (sub.when) variant(sub, tab);
      else group(sub, tab);
    }
  };
  type.attributes.forEach((definition) => field(definition, first));
  type.groups.forEach((held) => group(held, held.tab ? held.name : first));
  return columns;
}
