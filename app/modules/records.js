/**
 * The records: an attribute of the entities kind holds the identifiers of
 * the entities a relationship joined to its owner when the group that
 * writes it last changed. This module reads a record against the model as
 * it stands, says whether one has been written at all, and finds every
 * record in a model that no longer matches, which is what the messages
 * list shows. Pure functions over the model and the attribute definitions.
 */

import { nodeOf } from './model.js';
import { ENTITY_TYPES } from './metamodel.js';
import { plural, listed } from './text.js';
import { typeOf, groupsOf, isOutcome, isRationale } from './attributes.js';
import { entityLabel, relatedIds } from './queries.js';

/** What an entry out of step with the record says beneath its label, by state: one pattern, what happened since the last review, a deleted entity reading as removed, since to the reader it is the same fact. */
export const staleText = () => ({ unlinked: 'Removed since the last review.', deleted: 'Removed since the last review.', added: 'Added since the last review.' });

/**
 * What one event says, in the Messages tab and as the title of the
 * notification under the tab: the entity and what happened to it,
 * "PRM-008 was removed since the last review.", the tag's note in a
 * sentence.
 * @param {{ id: string, state: string }} entry  an entry of the record out of step
 */
export const eventText = (entry) => `${entry.id} was ${entry.state === 'added' ? 'added' : 'removed'} since the last review.`;

/**
 * The kind an event's message and notification wear: error where the
 * entity is removed, information where it is added.
 * @param {string} state
 * @returns {'info'|'error'}
 */
export const kindOf = (state) => (state === 'added' ? 'info' : 'error');

/**
 * The record once one of its events is marked reviewed: the entity
 * added since is written in, the one removed since is struck out, and
 * the rest stands as it was, so the record matches again when every
 * event is reviewed.
 * @param {string|undefined} record
 * @param {import('./model.js').Model} model
 * @param {string} subjectId
 * @param {string} relationship
 * @param {string} entryId  the entity whose event is reviewed
 */
export function reviewedRecord(record, model, subjectId, relationship, entryId) {
  const named = new Set(String(record ?? '').split(';').map((held) => held.trim()).filter(Boolean));
  if (relatedIds(model, subjectId, relationship).includes(entryId)) named.add(entryId);
  else named.delete(entryId);
  return recordOf([...named]);
}

/** A record of entities as it is stored: the identifiers in ascending order, parted by semicolons. */
export const recordOf = (ids) => [...new Set(ids)].sort().join('; ');

/**
 * The state of each entity a record names, against the model as it
 * stands: linked while the relationship holds, unlinked where the
 * entity stands but the relationship is gone, deleted where the entity
 * is gone; then, after them, each entity the relationship joins now
 * that the record does not name, added. Each with the label it has, or
 * its identifier where it is gone.
 * @param {string|undefined} record
 * @param {import('./model.js').Model} model
 * @param {string|null} subjectId
 * @param {string} relationship  a relationship type id
 * @returns {Array<{ id: string, label: string, state: 'linked'|'unlinked'|'deleted'|'added' }>}
 */
export function recordedStates(record, model, subjectId, relationship) {
  const ids = String(record ?? '').split(';').map((held) => held.trim()).filter(Boolean);
  const linked = new Set(subjectId === null ? [] : relatedIds(model, subjectId, relationship));
  const named = new Set(ids);
  const recorded = ids.map((id) => {
    const entity = nodeOf(model, id);
    /** @type {'deleted'|'linked'|'unlinked'} */
    const state = !entity ? 'deleted' : linked.has(id) ? 'linked' : 'unlinked';
    return { id, label: entity ? entityLabel(/** @type {import('./model.js').Entity} */ (entity)) : id, state };
  });
  const added = [...linked].filter((id) => !named.has(id)).map((id) => ({ id, label: entityLabel(/** @type {import('./model.js').Entity} */ (nodeOf(model, id))), state: /** @type {const} */ ('added') }));
  return [...recorded, ...added];
}

/**
 * Whether the group that writes a record holds a value: one of its
 * attributes, its rationales, outcomes and records aside, is set. Until
 * then nothing was recorded.
 * @param {string} code  the entity type
 * @param {import('./attributes.js').AttributeDefinition} definition  the record's definition
 * @param {Object<string, string>} values  the entity's, or the draft's
 */
export function recordWritten(code, definition, values) {
  return groupsOf(code)
    .filter((group) => group.name === definition.recorded)
    .some((group) => group.attributes.some((held) => !isOutcome(held) && !isRationale(held) && held.kind !== 'entities' && (values[held.key] ?? '').trim() !== ''));
}

/** The noun an entity type goes by in a sentence: the last word of its name, hazard, scenario. */
export const nounOf = (code) => (ENTITY_TYPES[code]?.name ?? 'entity').split(' ').at(-1).toLowerCase();

/**
 * The tab an attribute stands on, by the name of the tab group that
 * holds it, at any depth; null for one on the first tab.
 * @param {string} code
 * @param {string} key
 * @returns {string|null}
 */
export function tabNameOf(code, key) {
  const holds = (group) => group.attributes.some((held) => held.key === key) || (group.groups ?? []).some(holds);
  return (typeOf(code)?.groups ?? []).find((group) => group.tab && holds(group))?.name ?? null;
}

/**
 * @typedef {Object} Finding
 * @property {string} id  the entity
 * @property {string} type
 * @property {string} label
 * @property {import('./attributes.js').AttributeDefinition} definition  the record
 * @property {ReturnType<typeof recordedStates>[number]} entry  the entity out of step, with its state
 * @property {string} text
 */

/**
 * Every event in the model since a record was reviewed: an entity a
 * written record names since unlinked or deleted, or one related since
 * that it does not name. One finding per event, in the model's order,
 * the record's entries in theirs.
 * @param {import('./model.js').Model} model
 * @returns {Finding[]}
 */
export function findings(model) {
  const records = Object.keys(ENTITY_TYPES).flatMap((code) =>
    groupsOf(code).flatMap((group) => group.attributes.filter((held) => held.kind === 'entities').map((definition) => ({ code, definition })))
  );
  const found = [];
  for (const node of model.nodes.values()) {
    if (node.kind !== 'entity') continue;
    for (const { code, definition } of records) {
      if (node.type !== code || !recordWritten(code, definition, node.attributes)) continue;
      for (const entry of recordedStates(node.attributes[definition.key], model, node.id, definition.relationship)) {
        if (entry.state === 'linked') continue;
        found.push({ id: node.id, type: node.type, label: entityLabel(node), definition, entry, text: eventText(entry) });
      }
    }
  }
  return found;
}

/**
 * The messages' summary as the status bar says it: the entities to revisit,
 * counted by type, "2 accident scenarios and 1 single hazard to revisit";
 * empty with nothing to say.
 * @param {Finding[]} found
 */
export function messagesText(found) {
  /** @type {Map<string, Set<string>>} */
  const byType = new Map();
  for (const { type, id } of found) byType.set(type, new Set([...(byType.get(type) ?? []), id]));
  const parts = [...byType].map(([type, ids]) => {
    const name = ENTITY_TYPES[type].name.toLowerCase();
    return `${ids.size} ${ids.size === 1 ? name : `${name}s`}`;
  });
  if (parts.length === 0) return '';
  return `${listed(parts)} to revisit`;
}

/**
 * The model's size as the status bar says it: the entities and the
 * relationships it holds.
 * @param {import('./model.js').Model} model
 */
export function sizeText(model) {
  const entities = [...model.nodes.values()].filter((node) => node.kind === 'entity').length;
  const relationships = model.relationships.size;
  return `${plural(entities, 'entity')} and ${plural(relationships, 'relationship')}`;
}
