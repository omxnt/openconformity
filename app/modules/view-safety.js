/**
 * The safety function specification as a view: the project and its
 * revisions, then four tables, one per tab and one per sheet of the
 * workbook it saves as. Safety concept holds one row per function, its
 * identifier, designation, title and description under Safety function,
 * a column per attribute under its tab's name, under Architecture the
 * functions it is part of, the functions it decomposes into and the
 * elements it is allocated to, each as identifiers, and under
 * Annotations its diagram's file, saved beside the specification as the
 * workbook saves them, and its notes. Requirements holds
 * one row per system requirement expressing any function, each once,
 * its attributes and under Relationships the functions it expresses and
 * the verifications verifying it. Verification holds one row per system
 * verification verifying any of those requirements, each once, its
 * attributes and under Relationships the requirements and, through
 * them, the functions. Results holds one row per run under the
 * verification's identifier. So a requirement reads which functions and
 * verifications it stands between, and a verification which requirements
 * and functions it serves. The functions stand in tree order, a function
 * followed by the functions it decomposes into, depth first. An
 * attribute column is read from the type's definitions, the designation,
 * the title and the runs left out, as the columns module reads them.
 * A tab's rows are opened by one type, so its identifier, designation
 * and title are named plainly. Every table is fitted to its names. A pure function of the model.
 */

import { ATTRIBUTES, groupShown } from './attributes.js';
import { ENTITY_TYPES } from './metamodel.js';
import { relatedIds } from './queries.js';
import { tableRows, numbered, projectReads } from './fields.js';
import { typeColumns, valueCell, widthOf } from './type-columns.js';
import { projectSections } from './view-project.js';

/**
 * A tab's fields in the order the specification reads them: its own, with
 * the variant of a sub-group in force set right after the field it waits
 * on.
 * @param {import('./attributes.js').AttributeGroup} group
 * @param {Object<string, string>} values
 */
export function specifiedFields(group, values) {
  const fields = [...group.attributes];
  for (const sub of group.groups ?? []) {
    if (!groupShown(sub, values)) continue;
    const after = sub.when ? fields.findIndex((definition) => definition.key === sub.when.key) : -1;
    fields.splice(after === -1 ? fields.length : after + 1, 0, ...sub.attributes);
  }
  return fields;
}

/**
 * @param {import('./model.js').Model} model
 */
export function buildSafetyView(model) {
  const all = [...model.nodes.values()].filter((node) => node.kind === 'entity' && node.type === 'SAF').sort((a, b) => a.id.localeCompare(b.id));
  const ends = (id, type, side) =>
    [...model.relationships.values()]
      .filter((relationship) => relationship.type === type && relationship[side === 'target' ? 'source' : 'target'] === id)
      .map((relationship) => relationship[side])
      .sort();
  const partOf = new Set(all.flatMap((saf) => ends(saf.id, 'saf-decomposes-into-saf', 'target')));
  /** A function followed by every function it decomposes into, depth first, in identifier order among siblings. */
  const tree = (saf, seen = new Set()) => {
    if (seen.has(saf.id)) return [];
    seen.add(saf.id);
    return [saf, ...ends(saf.id, 'saf-decomposes-into-saf', 'target').map((id) => model.nodes.get(id)).filter(Boolean).flatMap((child) => tree(child, seen))];
  };
  const roots = all.filter((saf) => !partOf.has(saf.id));
  const ordered = roots.flatMap((root) => tree(root));
  const entity = (id) => /** @type {import('./model.js').Entity|undefined} */ (model.nodes.get(id));
  const values = (held) => ({ ...projectReads(held.type, model.attributes), ...held.attributes });
  const unique = (ids) => [...new Set(ids)].sort();
  const text = (held, key) => (held?.attributes[key] ?? '').trim();

  /** The three columns an entity opens its row with, under a group, named plainly since one type opens the rows of a tab. */
  const named3 = (group) => [
    { text: 'Identifier', group, narrow: true, width: 'identifier' },
    { text: 'Designation', group, narrow: true, width: 'designation' },
    { text: 'Title', group, width: 'title' },
  ];
  const named3Cells = (held) => [held ? { identifier: held.id } : '', text(held, 'reference'), text(held, 'title')];
  /** A type's attribute columns but the designation, the title and a table, grouped by tab, and the cells of one entity under them. */
  const specified = (code) => typeColumns(code).filter((column) => !['reference', 'title', 'runs'].includes(column.key));
  const attributeColumns = (code) => specified(code).map((column) => ({ text: column.name, group: column.tab, width: column.width }));
  const attributeCells = (code, held) => specified(code).map((column) => (held ? column.cell(values(held)) : ''));

  const FUNCTION = 'Safety function';
  /** The group the diagram's file and the notes stand under, as the workbook has them, and where a function's drawing is saved beside the specification. */
  const ANNOTATIONS = 'Annotations';
  const diagramFile = (id) => `diagrams/${id}.svg`;
  const drawn = ordered.filter((saf) => (saf.attributes.drawing ?? '') !== '');
  const files = drawn.map((saf) => ({ name: diagramFile(saf.id), text: saf.attributes.drawing }));
  const requirementsOf = (saf) => ends(saf.id, 'req-expresses-saf', 'source');
  const verificationsOf = (req) => relatedIds(model, req, 'ver-verifies-req');
  const runs = ATTRIBUTES.VER.groups.flatMap((group) => group.attributes).find((definition) => definition.kind === 'table');
  /** This view's widths in ems, as the risk assessment has them: an identifier list 11, a title 16, prose 24, the notes 30. */
  const LIST = 11;
  const fitted = (column) => ({ ...column, width: column.width === 'title' ? 16 : column.width === 'prose' ? (column.text === 'Notes' || column.text === 'Remarks' ? 30 : 24) : column.width });
  /** A list of related entities under a group, each its identifier. */
  const list = (text, group) => ({ text, group, width: LIST });

  /** A tab of one table, fitted to its names, one empty row where it has none. */
  const section = (name, columns, rows) => ({ name, tables: [{ fit: true, columns: columns.map(fitted), rows: rows.length > 0 ? rows : [{ id: null, cells: columns.map(() => '') }] }] });
  /** The requirements expressing any function, each once, and the verifications verifying any of those, each once, in identifier order. */
  const requirements = unique(ordered.flatMap(requirementsOf)).map(entity).filter(Boolean);
  const verifications = unique(requirements.flatMap((req) => verificationsOf(req.id))).map(entity).filter(Boolean);
  const functionsOf = (req) => ends(req.id, 'req-expresses-saf', 'target');
  const sections = [
    ...projectSections(model),
    section(
      'Safety concept',
      [
        ...named3(FUNCTION),
        ...attributeColumns('SAF').filter((column) => column.text !== 'Notes').map((column) => (column.group === ENTITY_TYPES.SAF.name.split(' ').at(-1) ? { ...column, group: FUNCTION } : column)),
        list('Part of', 'Architecture'),
        list('Decomposes into', 'Architecture'),
        list('Allocated to', 'Architecture'),
        { text: 'Diagram', group: ANNOTATIONS, narrow: true, width: 'text' },
        { text: 'Notes', group: ANNOTATIONS, width: 'prose' },
      ],
      ordered.map((saf) => ({
        id: saf.id,
        cells: [
          ...named3Cells(saf),
          ...attributeCells('SAF', saf).filter((held, i) => specified('SAF')[i].name !== 'Notes'),
          { identifiers: ends(saf.id, 'saf-decomposes-into-saf', 'source') },
          { identifiers: ends(saf.id, 'saf-decomposes-into-saf', 'target') },
          { identifiers: ends(saf.id, 'saf-allocated-to-elm', 'target') },
          (saf.attributes.drawing ?? '') === '' ? '' : diagramFile(saf.id),
          attributeCells('SAF', saf)[specified('SAF').findIndex((column) => column.name === 'Notes')],
        ],
      }))
    ),
    section(
      'Requirements',
      [...named3('System requirement'), ...attributeColumns('REQ').map((column) => ({ ...column, group: 'System requirement' })), list('Safety functions', 'Relationships'), list('System verifications', 'Relationships')],
      requirements.map((req) => ({ id: req.id, cells: [...named3Cells(req), ...attributeCells('REQ', req), { identifiers: functionsOf(req) }, { identifiers: verificationsOf(req.id) }] }))
    ),
    section(
      'Verification',
      [...named3('System verification'), ...attributeColumns('VER').map((column) => ({ ...column, group: 'System verification' })), list('System requirements', 'Relationships'), list('Safety functions', 'Relationships')],
      verifications.map((ver) => {
        const verified = unique(relatedIds(model, ver.id, 'ver-verifies-req').filter((id) => requirements.some((req) => req.id === id)));
        return { id: ver.id, cells: [...named3Cells(ver), ...attributeCells('VER', ver), { identifiers: verified }, { identifiers: unique(verified.flatMap((id) => ends(id, 'req-expresses-saf', 'target'))) }] };
      })
    ),
    section(
      'Results',
      [{ text: 'Identifier', group: 'Verification', narrow: true, width: 'identifier' }, ...(numbered(runs) ? [{ text: 'No.', group: 'Result', narrow: true, width: 'number' }] : []), ...runs.columns.map((column) => ({ text: column.name, group: 'Result', width: widthOf(column) }))],
      verifications.flatMap((ver) => tableRows(runs, ver.attributes[runs.key]).map((row, i) => ({ id: ver.id, cells: [{ identifier: ver.id }, ...(numbered(runs) ? [String(i + 1)] : []), ...row.map((cell, j) => valueCell(runs.columns[j], cell))] })))
    ),
  ];
  return { id: 'safety', title: 'Safety function specification', exports: ['excel'], saves: /** @type {const} */ ('whole'), sections, files };
}

export const SAFETY_VIEW = { id: 'safety', name: 'Safety function specification', build: buildSafetyView };
