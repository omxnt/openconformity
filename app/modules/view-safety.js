/**
 * The safety function specification as a view: one section per safety
 * function, in tree order, a function followed by the functions it
 * decomposes into, depth first. A function's section is six numbered
 * chapters under its identifier and label. Risk assessment names the
 * hazards, scenarios and measures the function reduces, Safety concept
 * holds the function's own tabs, Architecture names the functions and
 * elements it stands among, Requirements holds the system requirements
 * expressing it and Verification the verifications of those, one
 * subsection each as a table of field and value over every attribute of
 * its type but a drawing and a table, a variant group as the one in
 * force under the project's choice, and Results holds each
 * verification's runs. An entity named is a row of identifier,
 * designation and title. A save from a tab takes that function alone,
 * as Markdown, the one format the view saves as. A pure function of the
 * model.
 *
 * A part opens a block where it carries `heading`, the entity the block
 * is about. `number` and `caption` name a
 * chapter and `subnumber` and `subcaption` a table within it. A part
 * holds a table, or `prose` in its place, or `figure`, the drawing it
 * shows or null for none.
 */

import { ATTRIBUTES, groupShown, isOutcome } from './attributes.js';
import { entityLabel, relatedIds } from './queries.js';
import { setValues, tableRows, ratingView } from './fields.js';
import { checkDrawing } from './drawing.js';

/** The tabs of a safety function specified as fields, in the editor's order. */
const SPECIFIED = ['Behaviour', 'Characteristics', 'Fault handling'];

/** The column a relationship column is set in after. */
const TITLE = 'Title';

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
 * the editor's order but a drawing and a table, and a name shared by
 * variant groups once, read as the variant in force, a rating as its
 * outcome and a single field as its value.
 * @param {string} code
 * @returns {Array<{ name: string, cell: (values: Object<string, string>) => * }>}
 */
export function typeColumns(code) {
  const type = ATTRIBUTES[code];
  const columns = [];
  const field = (definition) => {
    if (definition.kind === 'drawing' || definition.kind === 'table') return;
    columns.push({ name: definition.name, cell: (values) => valueCell(definition, values[definition.key]) });
  };
  const variants = new Map();
  const variant = (sub) => {
    if (variants.has(sub.name)) {
      variants.get(sub.name).push(sub);
      return;
    }
    const held = [sub];
    variants.set(sub.name, held);
    columns.push({
      name: sub.name,
      cell: (values) => {
        const shown = held.find((candidate) => groupShown(candidate, values));
        if (!shown) return { lines: [''] };
        if (shown.attributes.some(isOutcome)) return { outcome: ratingView(shown.attributes, values) };
        return valueCell(shown.attributes[0], values[shown.attributes[0].key]);
      },
    });
  };
  const group = (held) => {
    held.attributes.forEach(field);
    for (const sub of held.groups ?? []) {
      if (sub.when) variant(sub);
      else group(sub);
    }
  };
  type.attributes.forEach(field);
  type.groups.forEach(group);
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

  /** A relationship column: the far ends of one type from the row's entity. */
  const related = (name, type) => ({ name, cell: (held, row) => ({ entities: relatedIds(model, row.id, type) }) });
  /** The rows of the risk assessment and the architecture: identifier, designation and title alone, the entity's own place holding the rest. */
  const namedRows = (ids) => ({
    named: true,
    sortable: false,
    columns: ['Identifier', 'Designation', TITLE],
    rows:
      ids.length === 0
        ? [{ id: null, cells: ['', '', ''] }]
        : ids.map((id) => {
            const held = entity(id);
            return { id: null, cells: [{ identifier: id }, ...['reference', 'title'].map((key) => valueCell({ kind: 'text' }, held?.attributes[key]))] };
          }),
  });

  /**
   * A chapter of one subsection per entity, headed by its identifier
   * and label, each a table of field and value over every column of
   * its type but the designation and the title the heading carries,
   * the relationship columns given first, and a dash where there is
   * none.
   */
  const blocksOf = (code, ids, number, caption, extra = [], num) => {
    if (ids.length === 0) return [{ number: num(number), caption, prose: '' }];
    const columns = typeColumns(code);
    const at = columns.findIndex((column) => column.name === TITLE) + 1;
    const all = [...extra, ...columns.slice(at)];
    return ids.map((id, i) => {
      const held = entity(id);
      return {
        ...(i === 0 ? { number: num(number), caption } : {}),
        subnumber: num(number, i + 1),
        subcaption: [id, held ? entityLabel(held) : ''].filter(Boolean).join(' '),
        spec: true,
        sortable: false,
        columns: ['Field', 'Value'],
        rows: all.map((column) => ({ id: null, cells: [column.name, held ? column.cell(values(held), held) : ''] })),
      };
    });
  };

  const block = (saf) => {
    const own = values(saf);
    const num = (...parts) => parts.join('.');
    const measures = ends(saf.id, 'saf-realises-prm', 'target');
    const scenarios = unique(measures.flatMap((id) => relatedIds(model, id, 'prm-reduces-risk-of-scn')));
    const hazards = unique([...scenarios.flatMap((id) => relatedIds(model, id, 'haz-contributes-to-scn')), ...measures.flatMap((id) => relatedIds(model, id, 'prm-eliminates-haz'))]);
    const requirements = ends(saf.id, 'req-expresses-saf', 'source');
    const verifications = unique(requirements.flatMap((id) => relatedIds(model, id, 'ver-verifies-req')));
    const fields = (name) => {
      const group = ATTRIBUTES.SAF.groups.find((held) => held.name === name);
      return {
        spec: true,
        sortable: false,
        columns: ['Field', 'Value'],
        rows: specifiedFields(group, own).map((definition) => ({ id: null, cells: [definition.name, valueCell(definition, own[definition.key])] })),
      };
    };
    const drawing = (own.drawing ?? '').trim();
    const runs = ATTRIBUTES.VER.groups.flatMap((group) => group.attributes).find((definition) => definition.kind === 'table');
    const results = verifications.map((id, i) => {
      const held = entity(id);
      return {
        ...(i === 0 ? { number: num(6), caption: 'Results' } : {}),
        subnumber: num(6, i + 1),
        subcaption: [id, held ? entityLabel(held) : ''].filter(Boolean).join(' '),
            sortable: false,
        columns: runs.columns.map((column) => column.name),
        rows: (held ? tableRows(runs, held.attributes[runs.key]) : []).map((row) => ({ id: null, cells: row.map((cell, j) => valueCell(runs.columns[j], cell)) })),
      };
    });
    return [
      { heading: saf.id, number: num(1), caption: 'Risk assessment', subnumber: num(1, 1), subcaption: 'Single hazards', ...namedRows(hazards) },
      { subnumber: num(1, 2), subcaption: 'Accident scenarios', ...namedRows(scenarios) },
      { subnumber: num(1, 3), subcaption: 'Protective measures', ...namedRows(measures) },
      { number: num(2), caption: 'Safety concept', subnumber: num(2, 1), subcaption: 'Description', prose: (own.description ?? '').trim() },
      ...SPECIFIED.map((name, i) => ({ subnumber: num(2, i + 2), subcaption: name, ...fields(name) })),
      { subnumber: num(2, 5), subcaption: 'Diagram', figure: drawing !== '' && checkDrawing(drawing).ok ? { id: saf.id, drawing } : null },
      { subnumber: num(2, 6), subcaption: 'Notes', prose: (own.notes ?? '').trim() },
      { number: num(3), caption: 'Architecture', subnumber: num(3, 1), subcaption: 'Part of', ...namedRows(ends(saf.id, 'saf-decomposes-into-saf', 'source')) },
      { subnumber: num(3, 2), subcaption: 'Decomposes into', ...namedRows(ends(saf.id, 'saf-decomposes-into-saf', 'target')) },
      { subnumber: num(3, 3), subcaption: 'Allocated to', ...namedRows(ends(saf.id, 'saf-allocated-to-elm', 'target')) },
      ...blocksOf('REQ', requirements, 4, 'Requirements', [], num),
      ...blocksOf('VER', verifications, 5, 'Verification', [related('Verifies', 'ver-verifies-req')], num),
      ...(results.length > 0 ? results : [{ number: num(6), caption: 'Results', prose: '' }]),
    ];
  };

  return {
    id: 'safety',
    title: 'Safety function specification',
    exports: ['markdown'],
    contents: true,
    page: true,
    sections: ordered.map((saf) => ({ name: entityLabel(saf) || saf.id, tables: block(saf) })),
  };
}

export const SAFETY_VIEW = { id: 'safety', name: 'Safety function specification', build: buildSafetyView };
