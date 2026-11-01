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
import { plural } from './text.js';
import { typeOf, groupsOf, isOutcome, isRationale } from './attributes.js';
import { entityLabel, relatedIds } from './queries.js';

/** What an entry out of step with the record says beneath its label, by state: one pattern, what happened since the last review, a deleted entity reading as removed, since to the reader it is the same fact. */
export const staleText = () => ({ unlinked: 'Removed since the last review.', deleted: 'Removed since the last review.', added: 'Added since the last review.', changed: 'Changed since the last review.' });

/** The verb an event's state takes in a sentence. */
const happened = { unlinked: 'removed', deleted: 'removed', added: 'added', changed: 'changed' };

/**
 * What one event says, in the Messages tab and as the title of the
 * notification under the tab: the entity and what happened to it,
 * "PRM-008 was removed since the last review.", the tag's note in a
 * sentence.
 * @param {{ id: string, state: string }} entry  an entry of the record out of step
 */
export const eventText = (entry) => `${entry.id} was ${happened[entry.state]} since the last review.`;

/**
 * The kind an event's message and notification wear: error where the
 * entity is removed, warning where it changed, information where it is
 * added.
 * @param {string} state
 * @returns {'info'|'warning'|'error'}
 */
export const kindOf = (state) => (state === 'added' ? 'info' : state === 'changed' ? 'warning' : 'error');

/** The key the digests of a record are stored under, the record's key with Digest appended. */
export const digestKeyOf = (definition) => `${definition.key}Digest`;

/**
 * A digest of an entity's attributes as they stand: FNV-1a over the
 * keys and values in key order, eight hex characters. The same text
 * gives the same digest, so a record can tell a change from none.
 * @param {import('./model.js').Entity} entity
 */
export function digestOf(entity) {
  const text = Object.keys(entity.attributes).sort().map((key) => `${key}\n${entity.attributes[key]}`).join('\n');
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

/**
 * The digests as they are stored beside a record: each identifier the
 * record names with the digest of its entity, in the record's order,
 * parted by semicolons; an identifier of an entity gone is left out.
 * @param {import('./model.js').Model} model
 * @param {string[]} ids
 */
export function digestsOf(model, ids) {
  return [...new Set(ids)]
    .sort()
    .map((id) => {
      const entity = nodeOf(model, id);
      return entity && entity.kind === 'entity' ? `${id} ${digestOf(entity)}` : null;
    })
    .filter((held) => held !== null)
    .join('; ');
}

/**
 * The baseline a project opens with: every written record whose digests
 * do not name a measure it names gets that measure's digest as it
 * stands, a digest already written left alone. A file from before
 * digests were written is read as reviewed with the measures as it
 * holds them, the only reading there is, so a change from here on is
 * told.
 * @param {import('./model.js').Model} model
 */
export function fillDigests(model) {
  const records = Object.keys(ENTITY_TYPES).flatMap((code) =>
    groupsOf(code).flatMap((group) => group.attributes.filter((held) => held.kind === 'entities').map((definition) => ({ code, definition })))
  );
  for (const node of model.nodes.values()) {
    if (node.kind !== 'entity') continue;
    for (const { code, definition } of records) {
      if (node.type !== code || !recordWritten(code, definition, node.attributes)) continue;
      const ids = String(node.attributes[definition.key] ?? '').split(';').map((held) => held.trim()).filter(Boolean);
      const key = digestKeyOf(definition);
      const taken = digestMap(node.attributes[key]);
      const missing = ids.filter((id) => !taken.has(id));
      if (missing.length === 0) continue;
      const filled = [...taken, ...digestMap(digestsOf(model, missing))];
      const digests = [...new Set(ids)].sort().filter((id) => filled.some(([held]) => held === id)).map((id) => `${id} ${filled.find(([held]) => held === id)[1]}`).join('; ');
      if (digests !== '') node.attributes[key] = digests;
    }
  }
}

/** The digests read back: identifier to digest. */
const digestMap = (digests) => new Map(String(digests ?? '').split(';').map((held) => held.trim().split(' ')).filter(([id, digest]) => id && digest).map(([id, digest]) => [id, digest]));

/**
 * The record once one of its events is marked reviewed: the entity
 * added or changed since is written in with the digest it has now, the
 * one removed since is struck out, and the rest stands as it was, so
 * the record matches again when every event is reviewed.
 * @param {{ record: string|undefined, digests: string|undefined }} held  the record and its digests as stored
 * @param {import('./model.js').Model} model
 * @param {string} subjectId
 * @param {string} relationship
 * @param {string} entryId  the entity whose event is reviewed
 * @returns {{ record: string, digests: string }}
 */
export function reviewedRecord(held, model, subjectId, relationship, entryId) {
  const named = new Set(String(held.record ?? '').split(';').map((item) => item.trim()).filter(Boolean));
  const digests = digestMap(held.digests);
  if (relatedIds(model, subjectId, relationship).includes(entryId)) {
    named.add(entryId);
    const entity = nodeOf(model, entryId);
    if (entity && entity.kind === 'entity') digests.set(entryId, digestOf(entity));
  } else {
    named.delete(entryId);
    digests.delete(entryId);
  }
  const ids = [...named].sort();
  return { record: recordOf(ids), digests: ids.filter((id) => digests.has(id)).map((id) => `${id} ${digests.get(id)}`).join('; ') };
}

/** A record of entities as it is stored: the identifiers in ascending order, parted by semicolons. */
export const recordOf = (ids) => [...new Set(ids)].sort().join('; ');

/**
 * The state of each entity a record names, against the model as it
 * stands: linked while the relationship holds and the entity reads as
 * its digest was taken, changed while it holds but the entity's
 * attributes differ from the digest, unlinked where the entity stands
 * but the relationship is gone, deleted where the entity is gone; then,
 * after them, each entity the relationship joins now that the record
 * does not name, added. Each with the label it has, or its identifier
 * where it is gone. A record without digests, from before they were
 * written, tells no change.
 * @param {string|undefined} record
 * @param {import('./model.js').Model} model
 * @param {string|null} subjectId
 * @param {string} relationship  a relationship type id
 * @param {string} [digests]  the digests stored beside the record
 * @returns {Array<{ id: string, label: string, state: 'linked'|'changed'|'unlinked'|'deleted'|'added' }>}
 */
export function recordedStates(record, model, subjectId, relationship, digests = '') {
  const ids = String(record ?? '').split(';').map((held) => held.trim()).filter(Boolean);
  const linked = new Set(subjectId === null ? [] : relatedIds(model, subjectId, relationship));
  const named = new Set(ids);
  const taken = digestMap(digests);
  const recorded = ids.map((id) => {
    const entity = nodeOf(model, id);
    const changed = entity && entity.kind === 'entity' && taken.has(id) && taken.get(id) !== digestOf(entity);
    /** @type {'deleted'|'linked'|'changed'|'unlinked'} */
    const state = !entity ? 'deleted' : !linked.has(id) ? 'unlinked' : changed ? 'changed' : 'linked';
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
      for (const entry of recordedStates(node.attributes[definition.key], model, node.id, definition.relationship, node.attributes[digestKeyOf(definition)])) {
        if (entry.state === 'linked') continue;
        found.push({ id: node.id, type: node.type, label: entityLabel(node), definition, entry, text: eventText(entry) });
      }
    }
  }
  return found;
}

/**
 * The messages' summary as the status bar says it: the tab it opens
 * with how many there are, "Messages (3)"; empty with nothing to say.
 * @param {Finding[]} found
 */
export function messagesText(found) {
  return found.length === 0 ? '' : `Messages (${found.length})`;
}

/**
 * The kinds among a set of findings, the worst first, for the glyphs the
 * status bar wears: error where any entity is removed, warning where any
 * changed, information where any is added.
 * @param {Finding[]} found
 * @returns {Array<'error'|'warning'|'info'>}
 */
export function kindsOf(found) {
  const kinds = new Set(found.map(({ entry }) => kindOf(entry.state)));
  /** @type {Array<'error'|'warning'|'info'>} */
  const order = ['error', 'warning', 'info'];
  return order.filter((kind) => kinds.has(kind));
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
