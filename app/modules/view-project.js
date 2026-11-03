/**
 * The project and its revisions as the sheets a view opens with: the
 * project as field and value without its revisions, and the revisions
 * as a sheet of their own, numbered where the editor numbers them, each
 * sheet's columns under the tab's name, so a sheet carries its name. The
 * model workbook and the risk assessment both open with these. A pure
 * function of the model.
 */

import { PROJECT } from './attributes.js';
import { tableRows, numbered } from './fields.js';
import { valueCell, widthOf } from './type-columns.js';

/**
 * A table attribute as a sheet: its columns, under the row's own name where one is given,
 * read from the definition, and a line per row, numbered from one where
 * the editor numbers the table's rows.
 * @param {*} definition
 * @param {string} [name]
 */
export const sheetOf = (definition, name = undefined) => {
  const number = numbered(definition);
  const grouped = name === undefined ? {} : { group: name };
  return {
    columns: [...(number ? [{ text: 'No.', ...grouped, narrow: true, width: 'number' }] : []), ...definition.columns.map((column) => ({ text: column.name, ...grouped, width: widthOf(column) }))],
    rowsOf: (value) => tableRows(definition, value).map((cells, i) => [...(number ? [String(i + 1)] : []), ...cells.map((cell) => ({ lines: cell === '' ? [''] : cell.split('\n') }))]),
  };
};

/**
 * A table with no rows shows one empty row, so the sheet still has its columns.
 * @param {Array<*>} columns
 * @param {Array<{ id: string|null, cells: Array<*> }>} rows
 */
export const filled = (columns, rows) => ({ columns, rows: rows.length > 0 ? rows : [{ id: null, cells: columns.map(() => '') }] });

/**
 * The Project and Revisions sections.
 * @param {import('./model.js').Model} model
 */
export function projectSections(model) {
  const definitions = [...PROJECT.attributes, ...PROJECT.groups.flatMap((group) => group.attributes)];
  const revisions = definitions.find((definition) => definition.kind === 'table');
  const project = {
    name: 'Project',
    tables: [
      {
        spec: true,
        sortable: false,
        columns: [{ text: 'Field', group: 'Project', width: 'text' }, { text: 'Value', group: 'Project', width: 'value' }],
        rows: [
          { id: null, cells: ['Name', model.name] },
          ...definitions.filter((definition) => definition.kind !== 'table').map((definition) => ({ id: null, cells: [definition.name, valueCell(definition, model.attributes[definition.key])] })),
        ],
      },
    ],
  };
  const sheet = sheetOf(revisions, revisions.name);
  const revisionsSection = {
    name: revisions.name,
    tables: [filled(sheet.columns, sheet.rowsOf(model.attributes[revisions.key]).map((cells) => ({ id: null, cells })))],
  };
  return [project, revisionsSection];
}
