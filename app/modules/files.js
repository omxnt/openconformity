/**
 * The project file: serialisation to the schema's shape, and the gates a
 * file passes on its way in.
 *
 * A file is always written in the current schema version. Serialisation
 * splits the one node collection into the schema's two arrays, walks the
 * filing tree so the arrays are in tree order, and writes dense order
 * integers per parent; array order carries no meaning.
 *
 * On opening, the format and the recorded version are read first, then the
 * checks run in order: a newer version refuses as newer, an invalid file
 * refuses as invalid, an older version migrates through the chain. The
 * rebuilt model then replays through
 * the model module against the current metamodel, a net behind the
 * validator. The loader carries attribute content verbatim: no seeding,
 * and no default titles. A file is parsed as data, never evaluated as
 * code.
 */

import { ENTITY_TYPES } from './metamodel.js';
import { createModel, addEntity, addFolder, relate, renameProject, restoreCounters } from './model.js';
import { validate, isPlainObject } from './validator.js';
import { joinTable } from './fields.js';

/** The schema version this software writes. */
export const SCHEMA_VERSION = 2;

/** The format marker of a project file. */
const FILE_FORMAT = 'openconformity-project';

/** The project's five revision keys of schema version 1, which the revisions table holds from version 2. */
export const REVISION_KEYS_V1 = ['version', 'date', 'author', 'role', 'changes'];

/** The requirement types of schema version 1, SEBoK's categories, which the EARS patterns replace from version 2. */
export const REQUIREMENT_TYPES_V1 = ['Function/Performance', 'Fit/Operational', 'Form', 'Quality', 'Compliance'];

/**
 * Version 1 to 2: the project's five revision values become the first
 * row of its revisions table, under the key revisions, the author and
 * the role as one cell on two lines, and the five keys leave. A file
 * with none of the five filled gets no row. A system requirement typed
 * by one of SEBoK's categories keeps it as written and is named, since
 * a category says nothing about the EARS pattern that stands in its
 * place. Everything else is carried as written.
 * @param {any} data
 * @returns {{ data: any, notices: string[] }}
 */
function migrate1to2(data) {
  const attributes = { ...(data.attributes ?? {}) };
  const held = (key) => (attributes[key] ?? '').trim();
  const row = [held('version'), held('date'), [held('author'), held('role')].filter(Boolean).join('\n'), held('changes')];
  for (const key of REVISION_KEYS_V1) delete attributes[key];
  const revisions = joinTable({ columns: ['revision', 'date', 'author', 'changes'].map((key) => ({ key })) }, [row]);
  if (revisions !== '') attributes.revisions = revisions;
  const migrated = { ...data, schemaVersion: 2 };
  if (Object.hasOwn(data, 'attributes') || revisions !== '') migrated.attributes = attributes;
  const notices = (Array.isArray(data.entities) ? data.entities : [])
    .filter((entity) => entity?.type === 'REQ' && REQUIREMENT_TYPES_V1.includes(entity.attributes?.type))
    .map((entity) => `${entity.id}  type ${entity.attributes.type}, a category of the earlier build. Choose the EARS pattern the requirement is written in.`);
  return { data: migrated, notices };
}

/**
 * The migration chain: one step per schema version, from that version to
 * the next.
 * @type {Object<number, (data: any) => { data: any, notices: string[] }>}
 */
const MIGRATIONS = { 1: migrate1to2 };

/**
 * @typedef {Object} LoadResult
 * @property {boolean} ok
 * @property {import('./model.js').Model} [model]  on success
 * @property {string[]} [notices]  on success, what the migrations said
 * @property {'newer'|'invalid'} [code]  on refusal
 * @property {string} [statement]  on refusal, the one sentence shown
 * @property {string[]} [problems]  on refusal, what the checks found
 */

// --- Writing -----------------------------------------------------------

/**
 * The file object a model serialises to, in the schema's shape: the node
 * collection split into folders and entities, in filing-tree order, with
 * dense order integers per parent, and the counters in the schema's key
 * order.
 * @param {import('./model.js').Model} model
 * @returns {Object}
 */
export function toFileObject(model) {
  /** @type {Object<string, number>} */
  const counters = {};
  for (const code of Object.keys(ENTITY_TYPES)) counters[code] = model.counters[code];
  counters.F = model.counters.F;

  const children = new Map();
  for (const node of model.nodes.values()) {
    if (!children.has(node.parent)) children.set(node.parent, []);
    children.get(node.parent).push(node);
  }
  const folders = [];
  const entities = [];
  const walk = (parentId) => {
    (children.get(parentId) ?? []).forEach((node, index) => {
      if (node.kind === 'folder') {
        folders.push({ id: node.id, name: node.name, parent: node.parent, order: index });
      } else {
        entities.push({
          id: node.id,
          type: node.type,
          parent: node.parent,
          order: index,
          attributes: { ...node.attributes },
        });
      }
      walk(node.id);
    });
  };
  walk(null);

  return {
    format: FILE_FORMAT,
    schemaVersion: SCHEMA_VERSION,
    name: model.name,
    ...(Object.keys(model.attributes).length > 0 ? { attributes: { ...model.attributes } } : {}),
    counters,
    folders,
    entities,
    relationships: [...model.relationships.values()].map((relationship) => ({
      type: relationship.type,
      source: relationship.source,
      target: relationship.target,
    })),
  };
}

/**
 * The text a project file holds.
 * @param {import('./model.js').Model} model
 * @returns {string}
 */
export function serialise(model) {
  return `${JSON.stringify(toFileObject(model), null, 2)}\n`;
}

/**
 * The default filename a project saves under: the project name slugified,
 * lowercased, marks stripped, runs of anything else a single dash, and
 * `untitled.json` when no name survives that.
 * @param {string} name
 * @returns {string}
 */
export function filenameFor(name) {
  const slug = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'untitled'}.json`;
}

// --- Reading -----------------------------------------------------------

/**
 * @param {'newer'|'invalid'} code
 * @param {string} statement
 * @param {string[]} [problems]
 * @returns {LoadResult}
 */
function refusal(code, statement, problems) {
  return problems ? { ok: false, code, statement, problems } : { ok: false, code, statement };
}

const INVALID_STATEMENT = 'The file is not a valid project file.';

/**
 * Gate 2: rebuild the model by replaying the file through the model
 * module, against the current metamodel. Behind the validator this is a
 * net that should never fire.
 * @param {any} data
 * @returns {{ ok: boolean, model?: import('./model.js').Model, problems?: string[] }}
 */
function buildModel(data) {
  const problems = [];
  const model = createModel();
  renameProject(model, data.name);
  if (isPlainObject(data.attributes)) model.attributes = { ...data.attributes };

  const childLists = new Map();
  const list = (parent) => {
    if (!childLists.has(parent)) childLists.set(parent, []);
    return childLists.get(parent);
  };
  for (const folder of data.folders) list(folder.parent).push({ kind: 'folder', record: folder });
  for (const entity of data.entities) list(entity.parent).push({ kind: 'entity', record: entity });
  for (const children of childLists.values()) children.sort((one, other) => one.record.order - other.record.order);

  let placed = 0;
  const walk = (parentId) => {
    for (const { kind, record } of childLists.get(parentId) ?? []) {
      const result =
        kind === 'folder'
          ? addFolder(model, record.name, { id: record.id, parent: record.parent })
          : addEntity(model, record.type, { id: record.id, parent: record.parent, attributes: record.attributes });
      if (!result.ok) {
        problems.push(`${record.id}: ${result.reason}`);
        continue;
      }
      placed += 1;
      walk(record.id);
    }
  };
  walk(null);
  if (placed !== data.folders.length + data.entities.length) {
    problems.push('Not every folder and entity could be placed in the tree.');
  }

  for (const relationship of data.relationships) {
    const result = relate(model, relationship.type, relationship.source, relationship.target, { acyclic: true });
    if (!result.ok) {
      problems.push(`${relationship.type} from ${relationship.source} to ${relationship.target}: ${result.reason}`);
    }
  }

  const counters = restoreCounters(model, data.counters);
  if (!counters.ok) problems.push(counters.reason);
  return problems.length > 0 ? { ok: false, problems } : { ok: true, model };
}

/**
 * The gates a parsed project passes, in order: the format and the recorded
 * version first, so a newer file refuses as newer, never as invalid; then
 * the validator against the recorded version; then the migration chain up
 * to the current version; then the replay. The browser-storage blob passes
 * through here too.
 * @param {any} data
 * @returns {LoadResult}
 */
export function loadProject(data) {
  try {
    return gates(data);
  } catch (error) {
    return refusal('invalid', INVALID_STATEMENT, [`The file could not be read: ${error instanceof Error ? error.message : String(error)}`]);
  }
}

/**
 * The gates themselves. An error escaping them, from a file that
 * exhausts the browser, is the refusal above.
 * @param {any} data
 * @returns {LoadResult}
 */
function gates(data) {
  if (!isPlainObject(data) || data.format !== FILE_FORMAT) {
    return refusal('invalid', 'The file is not an openconformity project file.');
  }
  if (!Number.isInteger(data.schemaVersion)) {
    return refusal('invalid', 'The file does not say which version wrote it.');
  }
  if (data.schemaVersion > SCHEMA_VERSION) {
    return refusal('newer', 'The file was written by a newer version of this software.');
  }

  const judged = validate(data, data.schemaVersion);
  if (!judged.ok) return refusal('invalid', INVALID_STATEMENT, judged.problems);

  const notices = [];
  let working = data;
  while (working.schemaVersion < SCHEMA_VERSION) {
    const step = MIGRATIONS[working.schemaVersion];
    if (!step) {
      return refusal('invalid', `The file's version, ${working.schemaVersion}, cannot be brought up to date.`);
    }
    const migrated = step(working);
    working = migrated.data;
    notices.push(...migrated.notices);
  }

  const replayed = buildModel(working);
  if (!replayed.ok) return refusal('invalid', INVALID_STATEMENT, replayed.problems);
  return { ok: true, model: replayed.model, notices };
}

/**
 * Open a project from the text of a file.
 * @param {string} text
 * @returns {LoadResult}
 */
export function openProject(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return refusal('invalid', INVALID_STATEMENT);
  }
  return loadProject(data);
}
