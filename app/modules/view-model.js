/**
 * The model workbook as a view: the whole model, a tab per entity type
 * in metamodel order, the project first and the relationships last. A
 * row is one entity in tree order: its identifier, where it is filed,
 * every attribute under its tab's name, read from the type's
 * definitions, then one column per relationship label the type takes
 * part in on each side, under Incoming and Outgoing as the graph lays
 * them out, named by the label alone and read from the row's entity,
 * holding the far ends' identifiers a line each whatever their type, and
 * named by its side too where a label stands on both. The project is
 * its name and attributes as field and value, and the relationships
 * one row each, source, label and target. A pure function of the model.
 */

import { PROJECT } from './attributes.js';
import { ENTITY_TYPES, RELATIONSHIP_TYPES } from './metamodel.js';
import { childrenOf } from './model.js';
import { relatedIds } from './queries.js';
import { typeColumns, valueCell } from './type-columns.js';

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
  /** Where an entity is filed: the folder's path of names, or the entity it is part of. */
  const filedUnder = (node) => {
    const parent = node.parent === null ? null : model.nodes.get(node.parent);
    if (!parent) return '';
    if (parent.kind === 'entity') return { identifiers: [parent.id] };
    const names = [];
    for (let held = /** @type {import('./model.js').Node|undefined} */ (parent); held; held = held.parent === null ? undefined : model.nodes.get(held.parent)) names.unshift(held.kind === 'folder' ? held.name : held.id);
    return names.join(' / ');
  };

  const project = {
    name: 'Project',
    tables: [
      {
        spec: true,
        sortable: false,
        columns: ['Field', 'Value'],
        rows: [
          { id: null, cells: ['Name', model.name] },
          ...[...PROJECT.attributes, ...PROJECT.groups.flatMap((group) => group.attributes)].map((definition) => ({ id: null, cells: [definition.name, valueCell(definition, model.attributes[definition.key])] })),
        ],
      },
    ],
  };

  const types = Object.keys(ENTITY_TYPES).map((code) => {
    const attributes = typeColumns(code);
    /** The labels of one side, each once, in metamodel order. */
    const labels = (side) => [...new Set(Object.values(RELATIONSHIP_TYPES).filter((type) => type[side] === code).map((type) => type.label))];
    const incoming = labels('target');
    const outgoing = labels('source');
    const both = incoming.filter((label) => outgoing.includes(label));
    const named = (label, group) => {
      const text = `${label[0].toUpperCase()}${label.slice(1)}`;
      return both.includes(label) ? { text, title: `${group} ${label}`, group } : { text, group };
    };
    const columns = [
      { text: 'Identifier', narrow: true },
      'Filed under',
      ...attributes.map((column) => ({ text: column.name, group: column.tab })),
      ...incoming.map((label) => named(label, 'Incoming')),
      ...outgoing.map((label) => named(label, 'Outgoing')),
    ];
    const far = (node, label, side) =>
      [...model.relationships.values()]
        .filter((relationship) => RELATIONSHIP_TYPES[relationship.type]?.label === label && relationship[side === 'target' ? 'source' : 'target'] === node.id)
        .map((relationship) => relationship[side])
        .sort();
    const rows = ordered
      .filter((node) => node.type === code)
      .map((node) => ({
        id: node.id,
        cells: [
          { identifier: node.id },
          filedUnder(node),
          ...attributes.map((column) => column.cell(values(node))),
          ...incoming.map((label) => ({ identifiers: far(node, label, 'source') })),
          ...outgoing.map((label) => ({ identifiers: far(node, label, 'target') })),
        ],
      }));
    return { name: listed(code), tables: [{ sortable: false, columns, rows: rows.length > 0 ? rows : [{ id: null, cells: columns.map(() => '') }] }] };
  });

  const relationships = {
    name: 'Relationships',
    tables: [
      {
        sortable: false,
        columns: [{ text: 'Source', narrow: true }, 'Relationship', { text: 'Target', narrow: true }],
        rows: [...model.relationships.values()].map((relationship) => ({ id: null, cells: [{ identifier: relationship.source }, RELATIONSHIP_TYPES[relationship.type]?.label ?? relationship.type, { identifier: relationship.target }] })),
      },
    ],
  };
  if (relationships.tables[0].rows.length === 0) relationships.tables[0].rows.push({ id: null, cells: ['', '', ''] });

  return { id: 'model', title: 'Model workbook', exports: ['excel'], saves: /** @type {const} */ ('whole'), sections: [project, ...types, relationships] };
}

export const MODEL_VIEW = { id: 'model', name: 'Model workbook', build: buildModelView };
