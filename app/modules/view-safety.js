/**
 * The safety function specification as a view: six tables over every
 * safety function, one per tab and one per sheet of the workbook it
 * saves as. Risk assessment names the hazards, scenarios and measures
 * each function reduces, Safety concept holds each function's own
 * fields, a column per attribute under its tab's name, Architecture
 * names the functions and elements each stands among, Requirements
 * holds one row per function and requirement expressing it with the
 * requirement's attributes, Verification one row per function,
 * requirement and verification of it with the verification's
 * attributes, and Results one row per run. Every column is named in
 * full, the function it is part of as the whole and those it
 * decomposes into as parts, so no two columns of a sheet share a name. The functions stand in tree
 * order, a function followed by the functions it decomposes into,
 * depth first. An attribute column is read from the type's
 * definitions, a drawing and a table left out, and a variant group as
 * the one in force under the project's choice. A pure function of the
 * model.
 */

import { ATTRIBUTES, groupShown, isOutcome } from './attributes.js';
import { ENTITY_TYPES } from './metamodel.js';
import { relatedIds } from './queries.js';
import { setValues, tableRows, ratingView } from './fields.js';

/**
 * A field's value as a cell: text as its lines, a choice as its tag, a
 * set as its tags, a record as its entities, nothing as nothing.
 * @param {{ kind: string, values?: string[] }} definition  the definition, or its kind alone
 * @param {string|undefined} value
 */
function valueCell(definition, value) {
  const text = String(value ?? '').trim();
  if (definition.kind === 'choice') return { choice: text };
  if (definition.kind === 'set') return { choices: setValues(definition, text) };
  if (definition.kind === 'entities') return { entities: text === '' ? [] : text.split(';').map((id) => id.trim()).filter(Boolean) };
  return { lines: text === '' ? [''] : text.split('\n') };
}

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
 * A type's columns for a row of one of its entities: every attribute in
 * the editor's order but a drawing, a table and the designation and
 * title the row opens with, each under the name of the tab it stands
 * on, and a name shared by variant groups once, read as the variant in
 * force, a rating as its outcome and a single field as its value.
 * @param {string} code
 * @returns {Array<{ name: string, tab: string, cell: (values: Object<string, string>) => * }>}
 */
export function typeColumns(code) {
  const type = ATTRIBUTES[code];
  const first = ENTITY_TYPES[code].name.split(' ').at(-1);
  const columns = [];
  const field = (definition, tab) => {
    if (['drawing', 'table'].includes(definition.kind) || ['reference', 'title'].includes(definition.key)) return;
    columns.push({ name: definition.name, tab, cell: (values) => valueCell(definition, values[definition.key]) });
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
  const values = (held) => ({ ...model.attributes, ...held.attributes });
  const unique = (ids) => [...new Set(ids)].sort();
  const text = (held, key) => (held?.attributes[key] ?? '').trim();

  /** The three columns an entity opens its row with, under a group, each named in full by the last word of its type or the word given. */
  const named3 = (code, group, word = ENTITY_TYPES[code].name.split(' ').at(-1)) => {
    return [
      { text: `${word} identifier`, group, narrow: true },
      { text: `${word} designation`, group, narrow: true },
      { text: `${word} title`, group },
    ];
  };
  const named3Cells = (held) => [held ? { identifier: held.id } : '', text(held, 'reference'), text(held, 'title')];
  /** A list of related entities as its three cells under those columns, the identifiers, the designations and the titles, one per line each. */
  const listed3Cells = (ids) => {
    const field = (key) => ({ lines: ids.length === 0 ? [''] : ids.map((id) => text(entity(id), key)) });
    return [{ identifiers: ids }, field('reference'), field('title')];
  };
  /** A type's attribute columns, grouped by tab, and the cells of one entity under them. */
  const attributeColumns = (code) => typeColumns(code).map((column) => ({ text: column.name, group: column.tab }));
  const attributeCells = (code, held) => typeColumns(code).map((column) => (held ? column.cell(values(held)) : ''));

  const FUNCTION = 'Safety function';
  const measuresOf = (saf) => ends(saf.id, 'saf-realises-prm', 'target');
  const scenariosOf = (saf) => unique(measuresOf(saf).flatMap((id) => relatedIds(model, id, 'prm-reduces-risk-of-scn')));
  const hazardsOf = (saf) => unique([...scenariosOf(saf).flatMap((id) => relatedIds(model, id, 'haz-contributes-to-scn')), ...measuresOf(saf).flatMap((id) => relatedIds(model, id, 'prm-eliminates-haz'))]);
  const requirementsOf = (saf) => ends(saf.id, 'req-expresses-saf', 'source');
  const verificationsOf = (req) => relatedIds(model, req, 'ver-verifies-req');
  const runs = ATTRIBUTES.VER.groups.flatMap((group) => group.attributes).find((definition) => definition.kind === 'table');

  /** A tab of one table, one empty row where it has none. */
  const section = (name, columns, rows) => ({ name, tables: [{ sortable: false, columns, rows: rows.length > 0 ? rows : [{ id: null, cells: columns.map(() => '') }] }] });
  const sections = [
    section(
      'Risk assessment',
      [...named3('SAF', FUNCTION), ...named3('HAZ', 'Single hazards'), ...named3('SCN', 'Accident scenarios'), ...named3('PRM', 'Protective measures')],
      ordered.map((saf) => ({ id: saf.id, cells: [...named3Cells(saf), ...listed3Cells(hazardsOf(saf)), ...listed3Cells(scenariosOf(saf)), ...listed3Cells(measuresOf(saf))] }))
    ),
    section(
      'Safety concept',
      [...named3('SAF', FUNCTION), ...attributeColumns('SAF')],
      ordered.map((saf) => ({ id: saf.id, cells: [...named3Cells(saf), ...attributeCells('SAF', saf)] }))
    ),
    section(
      'Architecture',
      [...named3('SAF', FUNCTION), ...named3('SAF', 'Part of', 'Whole'), ...named3('SAF', 'Decomposes into', 'Part'), ...named3('ELM', 'Allocated to')],
      ordered.map((saf) => ({
        id: saf.id,
        cells: [...named3Cells(saf), ...listed3Cells(ends(saf.id, 'saf-decomposes-into-saf', 'source')), ...listed3Cells(ends(saf.id, 'saf-decomposes-into-saf', 'target')), ...listed3Cells(ends(saf.id, 'saf-allocated-to-elm', 'target'))],
      }))
    ),
    section(
      'Requirements',
      [...named3('SAF', FUNCTION), ...named3('REQ', 'System requirement'), ...attributeColumns('REQ')],
      ordered.flatMap((saf) => requirementsOf(saf).map((id) => ({ id: saf.id, cells: [...named3Cells(saf), ...named3Cells(entity(id)), ...attributeCells('REQ', entity(id))] })))
    ),
    section(
      'Verification',
      [...named3('SAF', FUNCTION), ...named3('REQ', 'System requirement'), ...named3('VER', 'System verification'), ...attributeColumns('VER')],
      ordered.flatMap((saf) =>
        requirementsOf(saf).flatMap((req) => verificationsOf(req).map((id) => ({ id: saf.id, cells: [...named3Cells(saf), ...named3Cells(entity(req)), ...named3Cells(entity(id)), ...attributeCells('VER', entity(id))] })))
      )
    ),
    section(
      'Results',
      [...named3('SAF', FUNCTION), ...named3('VER', 'System verification'), ...runs.columns.map((column) => ({ text: column.name, group: 'Run' }))],
      ordered.flatMap((saf) =>
        unique(requirementsOf(saf).flatMap(verificationsOf)).flatMap((id) =>
          tableRows(runs, entity(id)?.attributes[runs.key]).map((row) => ({ id: saf.id, cells: [...named3Cells(saf), ...named3Cells(entity(id)), ...row.map((cell, j) => valueCell(runs.columns[j], cell))] }))
        )
      )
    ),
  ];
  return { id: 'safety', title: 'Safety function specification', exports: ['excel'], saves: /** @type {const} */ ('whole'), sections };
}

export const SAFETY_VIEW = { id: 'safety', name: 'Safety function specification', build: buildSafetyView };
