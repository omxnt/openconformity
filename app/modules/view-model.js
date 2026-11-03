/**
 * The model workbook as a view: the whole model, the project first as
 * field and value, its revisions as a sheet of their own, the messages,
 * the relationships and the diagrams, then a tab per entity type in
 * metamodel order, the verification results as a sheet of their own
 * after the system verifications. A row of a type's tab is one entity in
 * tree order: its identifier under the type's first tab, every attribute
 * under its tab's name read from the type's definitions, a table
 * attribute left to its own sheet, and the file its diagram is saved as.
 * Where an entity is filed is not written, folders being filing and not
 * model content. The messages are one row each as the Messages tab has
 * them, the relationships one row each, the source and the target as
 * identifier, designation and title under their side's name and the
 * label between, and the diagrams a sheet naming each drawing's file in
 * the folder the export saves beside the workbook. Every sheet's columns
 * stand under a name, the editor's tab or the sheet's own, so a sheet
 * carries its name. A pure function of the model.
 */

import { ENTITY_TYPES, RELATIONSHIP_TYPES } from './metamodel.js';
import { childrenOf } from './model.js';
import { projectSections, sheetOf, filled } from './view-project.js';
import { isRating, ratingColumns, ratingCells } from './view-risk.js';
import { findings } from './records.js';
import { typeColumns } from './type-columns.js';

/**
 * A type's name as a tab names its list: the name with its first word
 * kept and the rest lowered, in the plural, a y ending as ies and
 * legislation left as it is, being its own plural.
 * @param {string} code
 */
export function listed(code) {
  const name = `${ENTITY_TYPES[code].name[0]}${ENTITY_TYPES[code].name.slice(1).toLowerCase()}`;
  if (name.endsWith('legislation')) return name;
  if (name.endsWith('y')) return `${name.slice(0, -1)}ies`;
  return `${name}s`;
}

/**
 * @param {import('./model.js').Model} model
 */
export function buildModelView(model) {
  /** Every entity in tree order, folders walked and left out. */
  const ordered = [];
  const walk = (parentId) => {
    for (const node of childrenOf(model, parentId)) {
      if (node.kind === 'entity') ordered.push(node);
      walk(node.id);
    }
  };
  walk(null);
  const values = (held) => ({ ...model.attributes, ...held.attributes });
  /** Where an entity's diagram stands beside the workbook, named by its identifier. */
  const diagramFile = (id) => `diagrams/${id}.svg`;
  /** A record of entities stands as the identifiers alone, a line each, as every reference in the workbook does, the far type's own tab holding the rest. */
  const byIdentifier = (held) => (held && typeof held === 'object' && 'entities' in held ? { identifiers: held.entities } : held);

  const [project, revisionsSection] = projectSections(model);

  const method = model.attributes.estimationMethod ?? '';
  /** The group the Diagram and Notes columns of every type stand under. */
  const ANNOTATIONS = 'Annotations';
  /**
   * A type's parts in the editor's order, each its columns and the cells
   * of an entity under them: the identifier under the first tab, every
   * attribute under its tab's name, a rating as its parameters with their
   * rationales and what it comes to under the method in force, under its
   * tab's name too, the column names saying which estimation, and the
   * diagram's file where the Diagram tab stands, before the notes, the two
   * under Annotations.
   */
  const partsOf = (code) => {
    const attributes = typeColumns(code).filter((column) => column.kind !== 'table');
    const first = attributes[0]?.tab ?? ENTITY_TYPES[code].name.split(' ').at(-1);
    /** @type {Array<{ rating?: string, columns: Array<Object>, cells: (node: import('./model.js').Entity) => Array<*> }>} */
    const parts = [{ columns: [{ text: 'Identifier', group: first, narrow: true, width: 'identifier' }], cells: (node) => [{ identifier: node.id }] }];
    for (const column of attributes) {
      if (column.tab === 'Notes') parts.push({ columns: [{ text: 'Diagram', group: ANNOTATIONS, narrow: true, width: 'text' }], cells: (node) => [(node.attributes.drawing ?? '') === '' ? '' : diagramFile(node.id)] });
      if (column.kind === 'variant' && isRating(column.key)) {
        parts.push({ rating: column.key, columns: ratingColumns(column.key, method).map((held) => ({ ...held, group: column.tab })), cells: (node) => ratingCells(node, column.key, method, true) });
        continue;
      }
      const part = { columns: [{ text: column.name, group: column.tab === 'Notes' ? ANNOTATIONS : column.tab, width: column.width }], cells: (node) => [byIdentifier(column.cell(values(node)))] };
      // A record written with a rating stands just before that rating, the ground it rests on, so the initial and the residual estimation are parted by it.
      const before = column.kind === 'entities' ? parts.findIndex((held) => held.rating !== undefined && held.rating === column.definition?.recorded) : -1;
      if (before >= 0) parts.splice(before, 0, part);
      else parts.push(part);
    }
    return parts;
  };

  const types = Object.keys(ENTITY_TYPES).map((code) => {
    const parts = partsOf(code);
    const columns = parts.flatMap((part) => part.columns);
    const rows = ordered
      .filter((node) => node.type === code)
      .map((node) => ({ id: node.id, cells: parts.flatMap((part) => part.cells(node)) }));
    return { name: listed(code), tables: [filled(columns, rows)] };
  });

  /** The verification results, a sheet of their own after the system verifications: the verification's identifier under its first tab's name, the run's number and its columns under the Result tab's name, a row per run in tree order. */
  const verification = typeColumns('VER');
  const runs = verification.find((column) => column.kind === 'table');
  const runSheet = sheetOf(runs.definition, runs.tab);
  const runRows = ordered
    .filter((node) => node.type === 'VER')
    .flatMap((node) => runSheet.rowsOf(node.attributes[runs.key]).map((cells) => ({ id: node.id, cells: [{ identifier: node.id }, ...cells] })));
  const runsSection = {
    name: 'Verification results',
    tables: [filled([{ text: 'Identifier', group: verification[0].tab, narrow: true, width: 'identifier' }, ...runSheet.columns], runRows)],
  };

  /** An end of a relationship as three columns under its side's name, each named in full, the designation at the reference's width since an end is often a requirement of the legislative framework and the title at prose's, so an ordinary row stays on one line, and the cells of an entity under them. */
  const named3 = (side) => [
    { text: `${side} identifier`, group: side, narrow: true, width: 'identifier' },
    { text: `${side} designation`, group: side, narrow: true, width: 'reference' },
    { text: `${side} title`, group: side, width: 'prose' },
  ];
  const named3Cells = (id) => {
    const node = /** @type {import('./model.js').Entity|undefined} */ (model.nodes.get(id));
    return [{ identifier: id }, (node?.attributes.reference ?? '').trim(), (node?.attributes.title ?? '').trim()];
  };
  const relationships = {
    name: 'Relationships',
    tables: [
      filled(
        [...named3('Source'), { text: 'Label', group: 'Relationship', width: 'text' }, ...named3('Target')],
        [...model.relationships.values()].map((relationship) => ({
          id: null,
          cells: [...named3Cells(relationship.source), RELATIONSHIP_TYPES[relationship.type]?.label ?? relationship.type, ...named3Cells(relationship.target)],
        }))
      ),
    ],
  };

  /** The messages, the review state of the whole model, one row per message as the Messages tab has them: the entity, the measure it concerns, and what happened. */
  const messages = {
    name: 'Messages',
    tables: [
      filled(
        [
          { text: 'Identifier', group: 'Messages', narrow: true, width: 'identifier' },
          { text: 'Concerns', group: 'Messages', narrow: true, width: 'identifier' },
          { text: 'Message', group: 'Messages', width: 'prose' },
        ],
        findings(model).map((finding) => ({ id: finding.id, cells: [{ identifier: finding.id }, { identifier: finding.entry.id }, finding.text] }))
      ),
    ],
  };

  /**
   * The diagrams, after the relationships: a row per drawing in tree
   * order, its entity, its file and the picture, the sheet an index of
   * the folder saved beside the workbook, its Diagram column left blank
   * for the reader to paste the picture into.
   */
  const drawn = ordered.filter((node) => (node.attributes.drawing ?? '') !== '');
  const diagrams = {
    name: 'Diagrams',
    tables: [
      filled(
        [
          { text: 'Identifier', group: 'Diagrams', narrow: true, width: 'identifier' },
          { text: 'Designation', group: 'Diagrams', narrow: true, width: 'designation' },
          { text: 'Title', group: 'Diagrams', width: 'title' },
          { text: 'File', group: 'Diagrams', width: 'text' },
          { text: 'Diagram', group: 'Diagrams', width: 'picture' },
        ],
        drawn.map((node) => ({ id: node.id, cells: [{ identifier: node.id }, (node.attributes.reference ?? '').trim(), (node.attributes.title ?? '').trim(), diagramFile(node.id), { drawing: node.attributes.drawing, id: node.id }] }))
      ),
    ],
  };
  const files = drawn.map((node) => ({ name: diagramFile(node.id), text: node.attributes.drawing }));

  return { id: 'model', title: 'Model workbook', exports: ['excel'], saves: /** @type {const} */ ('whole'), sections: [project, revisionsSection, messages, relationships, diagrams, ...Object.keys(ENTITY_TYPES).flatMap((code, i) => (code === 'VER' ? [types[i], runsSection] : [types[i]]))], files };
}

export const MODEL_VIEW = { id: 'model', name: 'Model workbook', build: buildModelView };
