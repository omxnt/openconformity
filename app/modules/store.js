/**
 * The store: the one owner of what is open, the project, the selection,
 * the session state, the history, and the browser persistence behind
 * `commit`. Panes read from it and flows write through it; nothing else
 * holds state that outlives a render.
 *
 * Model state travels through history and marks the project unsaved.
 * Session state, the selection, the tree expansion, the theme, persists
 * on change, never enters history, and never dirties. Whether the project
 * is saved derives from one pointer: the history sequence the last save
 * stood at. Across sessions the derived boolean rides in the blob: a clean
 * restore seeds the pointer at the initial entry, a dirty one seeds it
 * unreachable.
 *
 * Picker mode is a third kind of state: the subject and the picks, each
 * an identifier with, where a pair admits more than one relationship, the
 * chosen one, of an add-relationship workflow in progress. It survives
 * commits, is never persisted, and never enters history. A change that
 * removes a picked entity clears that pick; one that removes the subject
 * closes the workflow.
 *
 * A session can hold no project at all: nothing commits, nothing
 * persists, and nothing is dirty until one is created or opened.
 *
 * The blob is a cache of the open project, holding the same file shape the
 * serialisation writes, and it passes the same loader on the way back. It
 * is kept by the browser's retention, IndexedDB behind a small
 * asynchronous interface, written after every change with only the
 * newest blob written where changes come faster than writes. A blob that
 * fails to load is set aside rather than deleted: at failure time it is
 * copied to the side record, where it survives every later persist until
 * the next failure replaces it. The restoration state says the previous
 * session could not be restored; the store never raises a file refusal
 * for it. A blob the previous generation kept in web storage is moved to
 * the retention once, on the first restore that finds it. The retention
 * also says when the origin's storage is nearly full, so the user can be
 * told before a write is refused.
 */

import { createModel, nodeOf } from './model.js';
import { createHistory } from './history.js';
import { toFileObject, loadProject } from './files.js';
import { fillDigests } from './records.js';
import { memoryRetention } from './retention.js';

/** The retention's record of the project and session blob. */
const PROJECT_RECORD = 'project';

/** The retention's record a blob that failed to load is copied to at failure time. */
const ASIDE_RECORD = 'aside';

/** The web-storage key the previous generation kept the blob under, read once to move it over. */
const PROJECT_KEY = 'openconformity.project';

/** The web-storage side key of the previous generation, moved over with it. */
const ASIDE_KEY = 'openconformity.project.aside';

/** The share of the origin's storage quota past which the user is told it is nearly full. */
const NEARLY_FULL = 0.8;

/** How often at most the retention is asked how full the storage is, in milliseconds. */
const ESTIMATE_PERIOD = 5000;

/** The theme's own key, beside the blob, so replacing the project does not reset it. */
const THEME_KEY = 'openconformity.theme';

/** The relationship view's key in the browser session: a reload keeps it, a new session opens on the default. */
const VIEW_KEY = 'openconformity.view';
/** Session storage: whether the relationship pane is collapsed to its head. */
const COLLAPSE_KEY = 'openconformity.relationships-collapsed';
/** Session storage: whether the navigator is collapsed to its rail. */
const NAVIGATOR_COLLAPSE_KEY = 'openconformity.navigator-collapsed';

/** The consent key in the browser session: the user's choice not to be asked before the external drawing editor loads, until the session ends. */
const CONSENT_KEY = 'openconformity.drawio-consent';
/** The chosen tabs' key in the browser session: the tab chosen for a type stays chosen until the session ends. */
const TABS_KEY = 'openconformity.tabs';
/** Session storage: the view open over the workspace, and its section, so a reload returns to it. */
const OPEN_VIEW_KEY = 'openconformity.open-view';
/** Whether the metamodel is open over the workspace, session state. */
const METAMODEL_KEY = 'openconformity.metamodel';

/** Session storage: the splitter positions, the navigator's width and the relationship pane's height, so a reload keeps the layout. */
const LAYOUT_KEY = 'openconformity.layout';

/** The two Carbon themes; null follows the system preference. */
const THEMES = ['white', 'g100'];

/** A sequence no history entry ever carries. */
const UNREACHABLE = -1;

/**
 * @param {Object} context
 * @param {{ getItem: (key: string) => string|null,
 *           setItem: (key: string, value: string) => void,
 *           removeItem: (key: string) => void }} context.storage
 *        localStorage in the browser, or a stand-in in tests: the theme,
 *        read before the first paint, and the previous generation's blob
 * @param {{ getItem: (key: string) => string|null,
 *           setItem: (key: string, value: string) => void,
 *           removeItem: (key: string) => void }} [context.session]
 *        sessionStorage: presentation choices that survive a reload but
 *        never a new session, and never enter the project blob
 * @param {import('./retention.js').Retention} [context.retention]
 *        the browser's retention of the project between sessions; an
 *        in-memory one where none is given
 */
export function createStore({ storage, session = null, retention = memoryRetention() }) {
  let model = createModel();
  const history = createHistory(model);
  let savedSequence = history.sequence();
  /** Whether a project is open at all. A fresh session has none. */
  let projectOpen = false;
  /** @type {string|null} */
  let selection = null;
  /** The rows selected, the anchor among them: several when the user extended the selection, else the anchor alone or none. In memory only. */
  let selectedSet = new Set();
  /** @type {Set<string>} */
  let expanded = new Set();
  /** Whether the project row is collapsed over the whole tree. */
  let projectCollapsed = false;
  /** @type {string|null} */
  let theme = null;
  /** @type {'fresh'|'restored'|'failed'} how the session began, decided by `restore` */
  let restoration = 'fresh';
  /** Whether the copy this session's failed restore set aside still stands in the retention. */
  let asideHeld = false;
  let persistFailed = false;
  /** Whether the origin's storage stands past the share the user is told about. */
  let storageNearlyFull = false;
  /** The newest persist asked for; an older one still queued is skipped when its turn comes. */
  let persistSequence = 0;
  /** The chain every write and removal joins, so they land in order and can be awaited. */
  let tail = Promise.resolve();

  /** What the session holds under a key, null where it holds nothing or refuses. */
  function sessionRead(key) {
    try {
      return session?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  /** Keep a value in the session under a key, or drop the key for null. A session store that refuses changes nothing. */
  function sessionWrite(key, value) {
    try {
      if (value === null) session?.removeItem(key);
      else session?.setItem(key, value);
    } catch {
      // A session store that refuses changes nothing.
    }
  }
  let lastEstimate = 0;
  /** @type {'list'|'graph'|'messages'} the relationship pane's presentation: graph by default, a reload keeping graph or list for the browser session, the messages never */
  let relationshipView = 'graph';
  /** @type {'list'|'graph'} the presentation the pane returns to when the messages are left */
  let viewBeforeMessages = 'graph';
  {
    const storedView = sessionRead(VIEW_KEY);
    if (storedView === 'list' || storedView === 'graph' || storedView === 'messages') relationshipView = storedView;
  }
  /** Whether the relationship pane stands collapsed to its head: session state, a reload keeping it */
  let relationshipsCollapsed = sessionRead(COLLAPSE_KEY) === 'true';
  /** Whether the navigator stands collapsed to its rail: session state, a reload keeping it */
  let navigatorCollapsed = sessionRead(NAVIGATOR_COLLAPSE_KEY) === 'true';
  /** Whether the library picker stands over the editor pane: opened from the toolbar, closed by its X or Escape, never kept across a reload. */
  let libraryOpen = false;
  /** @type {{ model: import('./model.js').Model, name: string, rootId: string }|null} a project from a file the library shows for this opening, its name as the navigator labels a project, and the row it stands under */
  let librarySource = null;
  /** Whether the diagram editor stands over the whole workspace: opened from a diagram in an edit, closed by Apply or Cancel, never kept across a reload. */
  let drawingOpen = false;
  /** Whether the editor holds an open edit, told by the editor so the actions can ask the store alone. */
  let editing = false;
  /** @type {Object<string, string>} the tab chosen per entity type, by name: session state, a reload keeping it */
  const chosenTabs = {};
  try {
    const storedTabs = JSON.parse(sessionRead(TABS_KEY) ?? '{}');
    if (storedTabs && typeof storedTabs === 'object' && !Array.isArray(storedTabs)) {
      for (const [code, name] of Object.entries(storedTabs)) if (typeof name === 'string') chosenTabs[code] = name;
    }
  } catch {
    // A session holding nonsense changes nothing.
  }
  /** @type {boolean} whether the user chose not to be asked again this session before the external drawing editor loads: session state, never the file's */
  let consented = sessionRead(CONSENT_KEY) === '1';
  /** @type {{ id: string, section: number }|null} the view open over the workspace, session state */
  let openView = null;
  try {
    const stored = JSON.parse(sessionRead(OPEN_VIEW_KEY) ?? 'null');
    if (stored && typeof stored.id === 'string') openView = { id: stored.id, section: Number.isInteger(stored.section) ? stored.section : 0 };
  } catch {
    // A session holding nonsense changes nothing.
  }
  /** @type {boolean} whether the metamodel is open over the workspace, session state, needing no project */
  let metamodelOpen = sessionRead(METAMODEL_KEY) === '1';
  /** @type {Object<string, number>} the splitter positions dragged this browser session, by pane */
  let layout = {};
  try {
    const stored = JSON.parse(sessionRead(LAYOUT_KEY) ?? '{}');
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
      for (const [pane, size] of Object.entries(stored)) if (Number.isFinite(size)) layout[pane] = size;
    }
  } catch {
    // A session holding nonsense changes nothing.
  }
  /** @type {{ id: string, name: string, section: number, rowId: string }|null} the view an entity was chosen from, for the way back; never stored */
  let viewReturn = null;
  function keepOpenView() {
    sessionWrite(OPEN_VIEW_KEY, openView === null ? null : JSON.stringify(openView));
  }
  /** The navigator's filter as typed: session state, never persisted, one truth for the tree and every enablement. */
  let navigatorFilter = '';
  /** @type {{ subject: string, picks: Array<{ id: string, form: { typeId: string, direction: 'outgoing'|'incoming' }|null }> }|null} */
  let picker = null;
  /** The rows cut and not yet pasted: session state, never persisted, one mark for the keys and the menus. */
  let cut = [];
  /** The rows copied and held for a paste: session state like the cut, and never held together with one. */
  let copied = [];
  const listeners = new Set();

  function notify() {
    for (const listener of listeners) listener();
  }

  function dirty() {
    return projectOpen && history.sequence() !== savedSequence;
  }

  /**
   * Ask the retention how full the origin's storage is, at most once a
   * period, and tell everyone when the answer crosses the line.
   */
  async function checkQuota() {
    const now = Date.now();
    if (now - lastEstimate < ESTIMATE_PERIOD) return;
    lastEstimate = now;
    const held = await retention.estimate().catch(() => null);
    const near = held !== null && held.quota > 0 && held.usage / held.quota >= NEARLY_FULL;
    if (near !== storageNearlyFull) {
      storageNearlyFull = near;
      notify();
    }
  }

  /**
   * Write the blob: the project in file shape, the session state beside
   * it. With no project open there is nothing to cache. The write joins
   * the chain; where a newer blob is queued by the time its turn comes,
   * it is skipped, so a burst of changes costs one write. A refused
   * write is on record until one succeeds, and each change of that
   * record is told.
   */
  function persist() {
    if (!projectOpen) return;
    const blob = {
      project: toFileObject(model),
      session: { selection, expanded: [...expanded], projectCollapsed, dirty: dirty() },
    };
    persistSequence += 1;
    const sequence = persistSequence;
    tail = tail
      .then(() => (sequence === persistSequence ? retention.write(PROJECT_RECORD, blob) : undefined))
      .then(
        () => {
          if (sequence !== persistSequence) return undefined;
          if (persistFailed) {
            persistFailed = false;
            notify();
          }
          return checkQuota();
        },
        () => {
          if (!persistFailed) {
            persistFailed = true;
            notify();
          }
        }
      );
  }

  /**
   * The filing ancestors of a node, nearest first, read before a change so
   * a vanished selection can land on the nearest survivor.
   * @param {string|null} id
   * @returns {string[]}
   */
  function ancestorsOf(id) {
    const trail = [];
    const seen = new Set();
    let current = id === null ? null : nodeOf(model, id);
    while (current && !seen.has(current.id)) {
      seen.add(current.id);
      current = nodeOf(model, current.parent);
      if (current) trail.push(current.id);
    }
    return trail;
  }

  /**
   * Keep the selection if it survived, else the nearest surviving ancestor
   * from the trail, else the root.
   * @param {string[]} trail
   */
  function repairSelection(trail) {
    for (const id of selectedSet) if (!model.nodes.has(id)) selectedSet.delete(id);
    if (selection === null || model.nodes.has(selection)) return;
    selection = trail.find((id) => model.nodes.has(id)) ?? null;
    selectedSet = selection === null ? new Set() : new Set([selection]);
  }

  /** Open every node above a row and the project row, so the row is in the tree. */
  function reveal(id) {
    projectCollapsed = false;
    const seen = new Set();
    for (let held = model.nodes.get(id); held && held.parent !== null && !seen.has(held.parent); held = model.nodes.get(held.parent)) {
      seen.add(held.parent);
      expanded.add(held.parent);
    }
  }

  /**
   * A change that removes a picked entity clears that pick; one that
   * removes the subject closes the workflow.
   */
  /** A change that removes the cut row forgets the cut. */
  function repairCut() {
    cut = cut.filter((id) => model.nodes.has(id));
    copied = copied.filter((id) => model.nodes.has(id));
  }

  function repairPicker() {
    if (picker === null) return;
    if (!model.nodes.has(picker.subject)) {
      picker = null;
      return;
    }
    picker.picks = picker.picks.filter((pick) => model.nodes.has(pick.id));
  }

  // --- The theme, read before anything else ---------------------------

  try {
    const storedTheme = storage.getItem(THEME_KEY);
    theme = THEMES.includes(storedTheme) ? storedTheme : null;
  } catch {
    theme = null;
  }

  /**
   * Install a blob the retention or the previous generation held: the
   * project through the loader the file passes, the session state
   * beside it. False where the blob does not load.
   * @param {{ project: unknown, session?: { dirty?: boolean, selection?: unknown, expanded?: unknown, projectCollapsed?: unknown } }} blob
   * @returns {boolean}
   */
  function install(blob) {
    try {
      const loaded = loadProject(blob.project);
      if (!loaded.ok) return false;
      fillDigests(loaded.model);
      model = loaded.model;
      const seeded = history.reset(model);
      savedSequence = blob.session?.dirty ? UNREACHABLE : seeded;
      const wanted = blob.session?.selection;
      selection = typeof wanted === 'string' && model.nodes.has(wanted) ? wanted : null;
      selectedSet = selection === null ? new Set() : new Set([selection]);
      const openIds = Array.isArray(blob.session?.expanded) ? blob.session.expanded : [];
      expanded = new Set(openIds.filter((id) => model.nodes.has(id)));
      projectCollapsed = blob.session?.projectCollapsed === true;
      projectOpen = true;
      return true;
    } catch {
      return false;
    }
  }

  /** Whether the last picking found the relationship pane folded and opened it, so the pane leaves the picking at its default rather than at a height it never had. */
  let pickingOpenedRelationships = false;

  /** Open the navigator where it stands folded, for a mode that needs it, without notifying. */
  function openNavigator() {
    if (!navigatorCollapsed) return;
    navigatorCollapsed = false;
    sessionWrite(NAVIGATOR_COLLAPSE_KEY, 'false');
  }


  /** Set the pane's collapsed state and keep it for the session, without notifying. */
  function collapseRelationships(collapsed) {
    relationshipsCollapsed = collapsed;
    sessionWrite(COLLAPSE_KEY, String(collapsed));
  }

  /** What web storage holds under a key, parsed where it parses, else as the text it is, else null. */
  function legacy(key) {
    let raw = null;
    try {
      raw = storage.getItem(key);
    } catch {
      raw = null;
    }
    if (raw === null || raw === undefined) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  }

  return {
    /**
     * Restore the previous session: the blob the retention holds, or
     * failing that the one the previous generation kept in web storage,
     * which is moved over and its keys removed. A blob that does not load
     * is set aside and the session begins on the landing, the state
     * saying so. Awaited once, before anything renders.
     */
    async restore() {
      let blob = null;
      try {
        blob = await retention.read(PROJECT_RECORD);
      } catch {
        blob = null;
      }
      let moving = false;
      if (blob === null) {
        blob = legacy(PROJECT_KEY);
        moving = blob !== null;
      }
      if (blob !== null) {
        restoration = install(blob) ? 'restored' : 'failed';
        if (restoration === 'failed') {
          try {
            await retention.write(ASIDE_RECORD, blob);
            asideHeld = true;
          } catch {
            // The retention refused the copy; the record it came from still holds the blob.
          }
        } else if (moving) {
          try {
            await retention.write(PROJECT_RECORD, blob);
          } catch {
            persistFailed = true;
          }
        }
      }
      if (moving || legacy(ASIDE_KEY) !== null) {
        const aside = legacy(ASIDE_KEY);
        if (aside !== null && restoration !== 'failed') {
          try {
            await retention.write(ASIDE_RECORD, aside);
          } catch {
            // The copy stays where it was.
          }
        }
        try {
          storage.removeItem(PROJECT_KEY);
          storage.removeItem(ASIDE_KEY);
        } catch {
          // Storage that refuses keeps its keys; the next restore tries again.
        }
      }
      notify();
    },

    /** Resolves once every persist and removal asked for so far has landed or been refused. */
    whenPersisted: () => tail,

    /** Whether the origin's storage stands past the share the user is told about. */
    storageNearlyFull: () => storageNearlyFull,

    /** @returns {import('./model.js').Model} */
    model: () => model,

    /** Whether a project is open at all. A fresh session has none. */
    hasProject: () => projectOpen,

    /** The history sequence the current entry carries. */
    sequence: () => history.sequence(),

    /** How the session began: fresh, restored, or failed to restore. */
    restoration: () => restoration,

    /** Whether the copy set aside by this session's failed restore still stands. */
    hasAside: () => asideHeld,

    /**
     * The set-aside copy as the retention holds it, read once every
     * queued write has landed; null where there is none or it cannot
     * be read.
     */
    aside: () => tail.then(() => retention.read(ASIDE_RECORD)).catch(() => null),

    /**
     * Remove the set-aside copy. The failed restore then has nothing
     * left to report, and the session counts as fresh.
     */
    discardAside() {
      asideHeld = false;
      restoration = 'fresh';
      tail = tail.then(() => retention.remove([ASIDE_RECORD])).catch(() => undefined);
      notify();
      return tail;
    },

    /** Whether the last write to browser storage failed. */
    persistFailed: () => persistFailed,

    /**
     * Clear everything this browser holds of the software: the project
     * and its set-aside copy, the theme, and the session state. The
     * session returns to the landing
     * with no project, as a fresh one begins. A file saved by the user
     * is not the browser's to clear.
     */
    clearBrowserData() {
      persistSequence += 1;
      tail = tail.then(() => retention.remove([PROJECT_RECORD, ASIDE_RECORD])).catch(() => undefined);
      for (const key of [PROJECT_KEY, ASIDE_KEY, THEME_KEY]) {
        try {
          storage.removeItem(key);
        } catch {
          // Storage that refuses has nothing left to keep either way.
        }
      }
      for (const key of [VIEW_KEY, COLLAPSE_KEY, NAVIGATOR_COLLAPSE_KEY, TABS_KEY, OPEN_VIEW_KEY, METAMODEL_KEY, CONSENT_KEY, LAYOUT_KEY]) sessionWrite(key, null);
      metamodelOpen = false;
      layout = {};
      relationshipsCollapsed = false;
      navigatorCollapsed = false;
      model = createModel();
      savedSequence = history.reset(model);
      projectOpen = false;
      asideHeld = false;
      restoration = 'fresh';
      selection = null;
      selectedSet = new Set();
      expanded = new Set();
      projectCollapsed = false;
      navigatorFilter = '';
      picker = null;
      cut = [];
      copied = [];
      editing = false;
      openView = null;
      viewReturn = null;
      theme = null;
      consented = false;
      relationshipView = 'graph';
      viewBeforeMessages = 'graph';
      libraryOpen = false;
      librarySource = null;
      drawingOpen = false;
      for (const code of Object.keys(chosenTabs)) delete chosenTabs[code];
      persistFailed = false;
      storageNearlyFull = false;
      notify();
    },

    /** @param {() => void} listener  @returns {() => void} */
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    // --- The model ----------------------------------------------------

    /**
     * Run one model change and make it a step: on success the change is
     * recorded in history, the selection repaired if the change removed
     * it, and the session persisted. A refused change touches nothing:
     * whatever it changed before it refused is undone by putting back
     * the model as the history holds it, with the counters as they were.
     * @template {{ ok: boolean, reason?: string }} T
     * @param {(model: import('./model.js').Model) => T} action
     * @returns {T}
     */
    commit(action) {
      if (!projectOpen) return /** @type {T} */ ({ ok: false, reason: 'No project is open.' });
      const trail = ancestorsOf(selection);
      const counters = { ...model.counters };
      const outcome = action(model);
      if (!outcome || outcome.ok !== true) {
        model = history.current(model);
        model.counters = counters;
        return outcome ?? /** @type {T} */ ({ ok: false, reason: 'The change returned no outcome.' });
      }
      history.record(model);
      repairSelection(trail);
      repairPicker();
      repairCut();
      persist();
      notify();
      return outcome;
    },

    dirty,

    /** Point the saved state at the entry now standing. */
    markSaved() {
      if (!projectOpen) return;
      savedSequence = history.sequence();
      persist();
      notify();
    },

    /**
     * Step back and drop what was stepped off: no entry, no redo. False
     * at the bottom.
     * @returns {boolean}
     */
    rollback() {
      const trail = ancestorsOf(selection);
      const rolled = history.rollback(model);
      if (rolled === null) return false;
      model = rolled;
      repairSelection(trail);
      repairPicker();
      repairCut();
      persist();
      notify();
      return true;
    },

    canUndo: () => history.canUndo(),
    canRedo: () => history.canRedo(),

    /** How many steps back and forward the arrows reach. */
    historyDepth: () => history.depth(),

    /** @returns {boolean} whether a step was taken */
    undo() {
      if (!history.canUndo()) return false;
      const trail = ancestorsOf(selection);
      model = history.undo(model);
      repairSelection(trail);
      repairPicker();
      repairCut();
      persist();
      notify();
      return true;
    },

    /** @returns {boolean} whether a step was taken */
    redo() {
      if (!history.canRedo()) return false;
      const trail = ancestorsOf(selection);
      model = history.redo(model);
      repairSelection(trail);
      repairPicker();
      repairCut();
      persist();
      notify();
      return true;
    },

    /**
     * Install another project: an opened file, or a new empty model. The
     * history starts over, the project stands saved, and the selection and
     * expansion clear. The theme stays.
     * @param {import('./model.js').Model} next
     */
    replaceProject(next) {
      model = next;
      savedSequence = history.reset(model);
      selection = null;
      selectedSet = new Set();
      expanded = new Set();
      projectCollapsed = false;
      navigatorFilter = '';
      picker = null;
      cut = [];
      copied = [];
      editing = false;
      openView = null;
      viewReturn = null;
      keepOpenView();
      projectOpen = true;
      persist();
      notify();
    },

    // --- Picker mode ----------------------------------------------------

    /** The workflow in progress, or null. The picks ride as copies. */
    picker: () =>
      picker === null
        ? null
        : { subject: picker.subject, picks: picker.picks.map((pick) => ({ ...pick })) },

    // --- The cut ------------------------------------------------------

    /** The rows cut and not yet pasted, empty when none. */
    cut: () => [...cut],

    /**
     * Mark rows as cut, or forget the mark with none. Session state,
     * never persisted, never in history, and never held with a copy.
     * @param {string[]} ids
     */
    setCut(ids) {
      if (!projectOpen) return;
      const next = ids.filter((id) => model.nodes.has(id));
      if (next.join() === cut.join() && (next.length === 0 || copied.length === 0)) return;
      cut = next;
      if (next.length > 0) copied = [];
      notify();
    },

    /** The rows copied and held for a paste, empty when none. */
    copied: () => [...copied],

    /**
     * Mark rows as copied, or forget the mark with none. One mark is
     * held at a time, so a copy forgets a cut. Session state, never
     * persisted, never in history.
     * @param {string[]} ids
     */
    setCopied(ids) {
      if (!projectOpen) return;
      const next = ids.filter((id) => model.nodes.has(id));
      if (next.join() === copied.join() && (next.length === 0 || cut.length === 0)) return;
      copied = next;
      if (next.length > 0) cut = [];
      notify();
    },

    /**
     * Start an add-relationship workflow pinned to this entity.
     * @param {string} subjectId
     */
    beginPicking(subjectId) {
      const subject = nodeOf(model, subjectId);
      if (!subject || subject.kind !== 'entity') return;
      picker = { subject: subjectId, picks: [] };
      pickingOpenedRelationships = relationshipsCollapsed;
      collapseRelationships(false);
      openNavigator();
      notify();
    },

    /**
     * Pick an entity, or unpick it. A fresh pick carries no chosen form:
     * the relationship is inferred from the pair until one is chosen.
     * @param {string} id
     */
    togglePick(id) {
      if (picker === null) return;
      const at = picker.picks.findIndex((pick) => pick.id === id);
      if (at >= 0) picker.picks.splice(at, 1);
      else picker.picks.push({ id, form: null });
      notify();
    },

    /**
     * Pick every entity named that is not yet picked, as one change: a
     * range picked with Shift.
     * @param {string[]} ids
     */
    pickAll(ids) {
      if (picker === null) return;
      const held = new Set(picker.picks.map((pick) => pick.id));
      const fresh = ids.filter((id) => !held.has(id));
      if (fresh.length === 0) return;
      for (const id of fresh) picker.picks.push({ id, form: null });
      notify();
    },

    /**
     * Unpick every entity named that is picked, as one change: a range
     * cleared with Shift.
     * @param {string[]} ids
     */
    unpickAll(ids) {
      if (picker === null) return;
      const gone = new Set(ids);
      const kept = picker.picks.filter((pick) => !gone.has(pick.id));
      if (kept.length === picker.picks.length) return;
      picker.picks = kept;
      notify();
    },

    /**
     * Choose the relationship a pick means, where its pair admits more
     * than one.
     * @param {string} id
     * @param {{ typeId: string, direction: 'outgoing'|'incoming' }} form
     */
    setPickChoice(id, form) {
      const pick = picker?.picks.find((held) => held.id === id);
      if (!pick) return;
      pick.form = form;
      notify();
    },

    /** Close the workflow. */
    endPicking() {
      if (picker === null) return;
      picker = null;
      notify();
    },

    // --- The selection ------------------------------------------------

    selection: () => selection,

    /**
     * Select a node, or nothing. An identifier not in the model selects
     * nothing. Every node above the selection opens, and so does the
     * project row, so the selected row is in the tree whichever pane
     * chose it.
     * @param {string|null} id
     */
    select(id) {
      if (!projectOpen) return;
      const next = id !== null && model.nodes.has(id) ? id : null;
      if (viewReturn !== null && next !== viewReturn.rowId) viewReturn = null;
      if (next === selection && selectedSet.size <= 1) return;
      selection = next;
      selectedSet = next === null ? new Set() : new Set([next]);
      if (next !== null) reveal(next);
      persist();
      notify();
    },

    /** The rows selected, the anchor among them, in the order they were taken. */
    selected: () => [...selectedSet],

    /**
     * Select several rows at once, the anchor among them, as a range or
     * a Cmd A does. Rows not in the model are left out, and the project
     * row is never among them. In memory only, the blob keeping the
     * anchor alone.
     * @param {string[]} ids
     * @param {string} anchorId
     */
    selectMany(ids, anchorId) {
      if (!projectOpen) return;
      const held = ids.filter((id) => typeof id === 'string' && model.nodes.has(id));
      if (held.length === 0) return;
      const anchor = held.includes(anchorId) ? anchorId : held[held.length - 1];
      if (viewReturn !== null && anchor !== viewReturn.rowId) viewReturn = null;
      selection = anchor;
      selectedSet = new Set(held);
      reveal(anchor);
      persist();
      notify();
    },

    /**
     * Add a row to the selection or remove it, the row becoming the
     * anchor when added and the last one left becoming the anchor when
     * the anchor is removed. Removing the last row selects nothing.
     * @param {string} id
     */
    toggleSelected(id) {
      if (!projectOpen || !model.nodes.has(id)) return;
      if (selectedSet.has(id)) {
        selectedSet.delete(id);
        if (selection === id) selection = [...selectedSet].at(-1) ?? null;
      } else {
        selectedSet.add(id);
        selection = id;
        reveal(id);
      }
      if (viewReturn !== null && selection !== viewReturn.rowId) viewReturn = null;
      persist();
      notify();
    },

    // --- Session state ------------------------------------------------

    /** @param {string} id */
    isExpanded: (id) => expanded.has(id),

    /**
     * Expand or collapse a node in the tree. Session state: persisted on
     * change, never in history, never dirtying.
     * @param {string} id
     * @param {boolean} open
     */
    setExpanded(id, open) {
      if (!model.nodes.has(id)) return;
      if (open === expanded.has(id)) return;
      if (open) expanded.add(id);
      else expanded.delete(id);
      persist();
      notify();
    },

    /**
     * Open the folders above every selected row, and the project row,
     * so an action on the selection acts on rows in view, the navigator
     * shown where it stood hidden. Session state like the expansion itself.
     */
    revealSelection() {
      if (!projectOpen || selectedSet.size === 0) return;
      const before = [projectCollapsed, expanded.size, navigatorCollapsed];
      for (const id of selectedSet) reveal(id);
      openNavigator();
      if (before[0] === projectCollapsed && before[1] === expanded.size && before[2] === navigatorCollapsed) return;
      persist();
      notify();
    },

    /** Whether the project row stands open over the tree. Open by default. */
    projectExpanded: () => !projectCollapsed,

    /**
     * Collapse or reopen the project row. Session state like a node's
     * expansion, held as its collapse so an absent record means open.
     * @param {boolean} open
     */
    setProjectExpanded(open) {
      if (!projectOpen) return;
      if (open === !projectCollapsed) return;
      projectCollapsed = !open;
      persist();
      notify();
    },

    /** The tab chosen for an entity type, or null for its first. */
    tabOf: (code) => chosenTabs[code] ?? null,

    /**
     * Choose a type's tab for the browser session. The editor has shown
     * the panel in place already, and no other surface shows the choice,
     * so nothing is notified.
     * @param {string} code
     * @param {string} name
     */
    setTab(code, name) {
      chosenTabs[code] = name;
      sessionWrite(TABS_KEY, JSON.stringify(chosenTabs));
    },

    /** The splitter positions kept for the browser session, by pane. */
    layout: () => ({ ...layout }),

    /**
     * Keep a splitter position for the browser session, never in the
     * project blob. No surface but the splitter shows it, so nothing is
     * notified.
     * @param {Object<string, number>} part
     */
    setLayout(part) {
      for (const [pane, size] of Object.entries(part)) if (Number.isFinite(size)) layout[pane] = size;
      sessionWrite(LAYOUT_KEY, JSON.stringify(layout));
    },


    /** The view open over the workspace, with its section, or null. */
    view: () => (projectOpen ? openView : null),

    /**
     * Open a view over the workspace, at a section. One truth for the
     * pane, the View menu and the editor's way back; kept for the
     * browser session, never in the project blob.
     * @param {string} id
     * @param {number} [section]
     */
    openView(id, section = 0) {
      if (!projectOpen || typeof id !== 'string' || metamodelOpen) return;
      openView = { id, section: Number.isInteger(section) && section >= 0 ? section : 0 };
      keepOpenView();
      notify();
    },

    closeView() {
      if (openView === null) return;
      openView = null;
      keepOpenView();
      notify();
    },

    /** Whether the metamodel is open over the workspace. */
    metamodel: () => metamodelOpen,

    openMetamodel() {
      if (metamodelOpen || (projectOpen && openView !== null)) return;
      metamodelOpen = true;
      sessionWrite(METAMODEL_KEY, '1');
      notify();
    },

    closeMetamodel() {
      if (!metamodelOpen) return;
      metamodelOpen = false;
      sessionWrite(METAMODEL_KEY, null);
      notify();
    },

    /** @param {number} section */
    setViewSection(section) {
      if (openView === null || !Number.isInteger(section) || section < 0 || section === openView.section) return;
      openView = { ...openView, section };
      keepOpenView();
      notify();
    },

    /** The view an entity was chosen from, with the row, or null. */
    viewReturn: () => viewReturn,

    /**
     * Record, or clear, the way back to a view. Selecting another entity
     * clears it too.
     * @param {{ id: string, name: string, section: number, rowId: string }|null} value
     */
    setViewReturn(value) {
      viewReturn = value;
      notify();
    },

    /** Which presentation the relationship pane shows. */
    relationshipView: () => relationshipView,

    /**
     * Choose the relationship pane's presentation. One truth for the
     * pane's tabs and the status bar, graph or list kept for the browser
     * session, the messages a tab for the visit alone, and never in the
     * project blob.
     * @param {'list'|'graph'|'messages'} view
     */
    setRelationshipView(view) {
      if (view !== 'list' && view !== 'graph' && view !== 'messages') return;
      if (view === relationshipView && !relationshipsCollapsed) return;
      if (view === 'messages' && relationshipView !== 'messages') viewBeforeMessages = relationshipView;
      sessionWrite(VIEW_KEY, view);
      relationshipView = view;
      collapseRelationships(false);
      notify();
    },

    /**
     * The mode open, one at a time, in the order one stands over another:
     * the diagram editor over the workspace, a picking in the tree, the
     * library over the editor, a view or the metamodel over the workspace,
     * or an edit in the editor. Null when none. The messages are not a
     * mode, they are a view of the relationship pane that owns nothing.
     * @returns {'drawing'|'picking'|'library'|'view'|'metamodel'|'editing'|null}
     */
    mode: () => {
      if (drawingOpen) return 'drawing';
      if (picker !== null) return 'picking';
      if (libraryOpen) return 'library';
      if (projectOpen && openView !== null) return 'view';
      if (metamodelOpen) return 'metamodel';
      if (editing) return 'editing';
      return null;
    },

    /**
     * Told by the editor when an edit begins or ends, so the mode is read
     * from one place.
     * @param {boolean} open
     */
    setEditing(open) {
      if (open === editing) return;
      editing = open;
      notify();
    },

    /** Whether the diagram editor stands over the whole workspace. */
    drawingOpen: () => drawingOpen,

    /**
     * Show the diagram editor over the workspace, or hand the workspace
     * back to its panes.
     * @param {boolean} open
     */
    setDrawingOpen(open) {
      if (open === drawingOpen) return;
      drawingOpen = open;
      notify();
    },

    /** Whether the library picker stands over the editor pane. */
    libraryOpen: () => libraryOpen,

    /**
     * Show the library picker over the editor pane, or hand the pane back
     * to the editor.
     * @param {boolean} open
     */
    setLibraryOpen(open, source = null) {
      const next = open ? source : null;
      if (open === libraryOpen && next === librarySource) return;
      libraryOpen = open;
      librarySource = next;
      if (open) openNavigator();
      notify();
    },

    /** The project from a file the open library shows in place of the shipped one, or null for the shipped one. */
    librarySource: () => librarySource,

    /** Whether the relationship pane shows its Messages tab. */
    messagesOpen: () => relationshipView === 'messages',

    /**
     * Show the Messages tab of the relationship pane, expanding it, or
     * return the pane to the graph or the list it showed before.
     * @param {boolean} open
     */
    setMessagesOpen(open) {
      this.setRelationshipView(open ? 'messages' : viewBeforeMessages);
    },

    /** Whether the relationship pane stands collapsed to its head. */
    relationshipsCollapsed: () => relationshipsCollapsed,
    /** Whether the last picking opened a folded relationship pane. */
    pickingOpenedRelationships: () => pickingOpenedRelationships,

    /**
     * Collapse the relationship pane to its head, or expand it again,
     * never while picking, when its head holds Done and Cancel.
     * Session state like the view: kept for a reload within the session,
     * gone with it, never in a file.
     * @param {boolean} collapsed
     */
    setRelationshipsCollapsed(collapsed) {
      if (collapsed === relationshipsCollapsed || picker !== null) return;
      collapseRelationships(collapsed);
      notify();
    },

    /** Whether the navigator stands collapsed to its toolbar. */
    navigatorCollapsed: () => navigatorCollapsed,

    /**
     * Collapse the navigator to its rail, or expand it again, never while
     * picking, when the candidates are in it, nor while the library is
     * open, when the selection is where the import is filed. Session
     * state like the relationship pane's, kept for a reload within the
     * session, gone with it, never in a file.
     * @param {boolean} collapsed
     */
    setNavigatorCollapsed(collapsed) {
      if (collapsed === navigatorCollapsed || picker !== null || libraryOpen) return;
      navigatorCollapsed = collapsed;
      sessionWrite(NAVIGATOR_COLLAPSE_KEY, String(collapsed));
      notify();
    },

    /** Whether the user chose not to be asked again this session before the external drawing editor loads. */
    consented: () => consented,

    /**
     * Record, or withdraw, the choice not to be asked again this
     * session. Session state like the tabs: kept for a reload within the
     * session, gone with it, never in a file, told to no one.
     * @param {boolean} held
     */
    setConsented(held) {
      consented = held === true;
      sessionWrite(CONSENT_KEY, consented ? '1' : null);
    },

    /** The navigator's filter as typed. */
    navigatorFilter: () => navigatorFilter,

    /**
     * Set the navigator's filter. One truth for the tree, the drag
     * guards, and the move enablements; never persisted.
     * @param {string} text
     */
    setNavigatorFilter(text) {
      if (typeof text !== 'string' || text === navigatorFilter) return;
      navigatorFilter = text;
      notify();
    },

    theme: () => theme,

    /**
     * Choose a theme, or null to follow the system preference.
     * @param {string|null} value
     */
    setTheme(value) {
      const next = THEMES.includes(value) ? value : null;
      if (next === theme) return;
      theme = next;
      try {
        if (theme === null) storage.removeItem(THEME_KEY);
        else storage.setItem(THEME_KEY, theme);
      } catch {
        // The theme holds for this session and the next one starts from the system's.
      }
      notify();
    },
  };
}
