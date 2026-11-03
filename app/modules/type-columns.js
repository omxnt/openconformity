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
 * @property {string} kind  the attribute's kind, or variant where several variants share the column
 * @property {string} width  the width the column is given in a view, by what it is expected to hold, one of WIDTHS
 * @property {Object} [definition]  the attribute's definition, where one attribute alone stands behind the column
 * @property {(values: Object<string, string>) => *} cell  the cell for an entity's values, the project's beneath them
 */

/**
 * The widths a view's columns take, by what a column is expected to hold,
 * in ems on the page, a sheet deriving its own from them, fixed: a longer value
 * wraps inside, a header longer than it widening the column alone. Prose
 * is the widest, being what runs on, and a title the next.
 */
export const WIDTHS = {
  mark: { em: 9 },
  identifier: { em: 10 },
  designation: { em: 10 },
  reference: { em: 15 },
  date: { em: 9 },
  number: { em: 5 },
  entities: { em: 9 },
  tag: { em: 13 },
  text: { em: 14 },
  link: { em: 20 },
  title: { em: 22 },
  prose: { em: 34 },
  value: { em: 44 },
};

/**
 * A kind's width in a sheet, in Excel's characters, from its width on the
 * page: the page's 14px em over the seven pixels a character of Excel's
 * default font takes, so a sheet's columns stand as wide as the view's
 * and text wraps at about the same place.
 * @param {keyof typeof WIDTHS} kind
 */
/** A column's width in Excel characters, from its kind or from the ems a view sets on it. @param {string|number} width */
export const sheetWidth = (width) => Math.round(((typeof width === 'number' ? width : WIDTHS[width].em) * 14) / 7);

/**
 * The width kind an attribute's column takes: a revision's mark, the
 * designation, a reference where the legislative framework names it so,
 * and the title by their keys, an author or who performed
 * a run a short text though it runs to two lines, the rest by the attribute's kind, prose
 * for any text that runs on.
 * @param {{ key?: string, name?: string, kind: string }} definition
 */
export function widthOf(definition) {
  if (definition.key === 'revision') return 'mark';
  if (definition.key === 'reference') return definition.name === 'Reference' ? 'reference' : 'designation';
  if (definition.key === 'title') return 'title';
  if (definition.key === 'author' || definition.key === 'by') return 'text';
  return { text: 'text', multiline: 'prose', choice: 'tag', set: 'tag', date: 'date', number: 'number', hyperlink: 'link', entities: 'entities', table: 'prose' }[definition.kind] ?? 'text';
}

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
    columns.push({ key: definition.key, name: definition.name, tab, kind: definition.kind, width: widthOf(definition), definition, cell: (values) => valueCell(definition, values[definition.key]) });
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
      kind: 'variant',
      width: 'tag',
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
