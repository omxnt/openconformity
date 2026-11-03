/**
 * The editor: the attributes of the selection, view-only until Edit, and
 * applied on Save. The pane's header is its working surface, the
 * selection's designation and the mode's actions, and hides when nothing
 * is selected. The pane renders only the attributes the definitions carry
 * for the type; content under any other key is never shown and never
 * touched. A draft lives only here and only until Save or Cancel: the
 * flows ask the confirm/discard question before anything would destroy
 * one, and a render never rebuilds over an open draft.
 */

import { attributesFor, typeOf, groupsOf, SHARED_HELP, isOutcome, isRationale, leaderOf, groupShown, fieldNote, hasNote } from './attributes.js';
import { firstTabName, setValues, joinSet, tableRows, linkable, draftChanged , choiceOptions } from './fields.js';
import { openMultiSelect } from './multiselect.js';
import { nodeOf } from './model.js';
import { ENTITY_TYPES } from './metamodel.js';
import { TYPE_ICONS, FOLDER_ICON, PROJECT_ICON } from './icons.js';
import { el, icon, tabKeys, tooltipTag, tooltipOn, scrollingTabs } from './dom.js';
import { entityLabel, projectLabel, relatedIds } from './queries.js';
import { staleText, recordOf, recordedStates, recordWritten, reviewedRecord, eventText, kindOf, digestKeyOf, digestsOf } from './records.js';
import { emptyState, notice } from './pane.js';
import { ratingCell } from './rating-cell.js';
import { drawingCell } from './drawing-cell.js';
import { tableOf, tableCell, tableControl } from './table-control.js';
import { landing } from './landing.js';

/**
 * The project's field set: the name, mapped to the model's own name
 * rather than the attribute bag.
 */
const PROJECT_FIELDS = [{ key: 'name', name: 'Name', kind: 'text', help: "The project's name, which the saved file is named after." }];
/** How many of the project's own attributes stand before its name on the first tab: the designation and the organisation. */
const NAME_AFTER = 2;


/**
 * @param {Object} context
 * @param {ReturnType<import('./store.js').createStore>} context.store
 * @param {HTMLElement} context.head
 * @param {HTMLElement} context.body
 * @param {ReturnType<import('./drawing-editor.js').createDrawingSurface>} [context.drawingSurface]  the pane over the workspace a diagram is edited on
 * @param {(id: string, definition: Object, entryId: string) => void} [context.onReview]  an event on a record marked reviewed in view
 * @param {(id: string) => void} [context.onSelect]  an entity a record names, chosen from its tag in view
 * @param {ReturnType<import('./dialog.js').createDialogs>} [context.dialogs]  the dialogs a rating, a drawing and a table open
 * @param {ReturnType<import('./overlay.js').createOverlay>} [context.overlay]  the overlay a multiselect stacks on
 * @param {(id: string, values: Object<string, string>) => boolean} context.onSave
 * @param {(values: Object<string, string>) => Promise<boolean>|boolean} [context.onSaveProject]  the project's draft, asked about first where it removes what entities hold
 * @param {(code: string, ids: string[], values: Object<string, string>) => Promise<boolean>|boolean} [context.onSaveMany]  a bulk edit's filled fields, set on every entity of the type selected
 * @param {(entries: Array<{ name: string, value: string }>) => Promise<boolean>} [context.onRemoval]  asks before a save removes what hidden groups still hold
 * @param {() => void} context.onCancel
 * @param {() => void} context.onRename
 * @param {() => void} [context.onReturn]  back to the view the entity was chosen from
 * @param {(event: KeyboardEvent) => void} [context.onEscape]
 * @param {(id: string) => void} [context.onAction]  runs a landing action by identifier, resolved at click time
 */
export function createEditor({
  store,
  head,
  body,
  onSave,
  onSaveProject = () => true,
  onSaveMany = async () => true,
  onCancel,
  onRename,
  onReturn = () => {},
  onRemoval = async () => true,
  onEscape = () => {},
  onAction = () => {},
  onReview = () => {},
  onSelect = () => {},
  dialogs = null,
  drawingSurface = null,
  overlay = null,
}) {
  /** @type {Object|null} the entity on the surface, this render */
  let current = null;
  /** @type {'view'|'edit'} */
  let mode = 'view';
  /** @type {string|null} the entity the open draft belongs to */
  let editingId = null;
  /** Whether the open draft edits the project itself. */
  let editingProject = false;
  /** The bulk edit open, its type and the entities it applies to, or null. */
  let bulk = null;

  /** @type {Array<() => void>} what recomputes each computed field of the open edit */
  let refreshers = [];
  /** @type {Array<{ held: HTMLElement, shown: (draft: Object<string, string>) => boolean, group?: import('./attributes.js').AttributeGroup }>} what is shown on a condition, this render, in document order, a group's wrapper naming its group */
  let conditionals = [];
  /** @type {Array<{ definition: Object, input: HTMLInputElement, digests: HTMLInputElement }>} the records of entities the open edit keeps, with their digests, refreshed when the group each waits on changes */
  let records = [];
  /** @type {Map<string, HTMLElement>} the tab's grid each group stands on, by the group's name, so a record can flag the tab of the group it was written for */
  let panelOfGroup = new Map();
  /** @type {Map<string, string>} the group each key of the mounted type stands in, by name */
  let groupOfKey = new Map();
  /** @type {Map<string, import('./attributes.js').AttributeDefinition>} the definition of each key of the mounted type */
  let definitionOfKey = new Map();
  /** What the diagram on the surface is of, for its names. */
  const subject = () => (current ? entityLabel(current) || current.id : 'the entity');
  for (const kind of ['input', 'change']) {
    body.addEventListener(kind, (event) => {
      recordFrom(event.target);
      followConditions();
      for (const refresh of refreshers) refresh();
    });
  }

  /**
   * Refresh every record waiting on the group the changed control
   * stands in, from the relationships as they stand.
   * @param {EventTarget|null} target
   */
  function recordFrom(target) {
    const control = target instanceof Element ? /** @type {HTMLElement|null} */ (target.closest('[data-key]')) : null;
    const key = control?.dataset.key;
    if (!key || editingId === null) return;
    const changed = definitionOfKey.get(key);
    if (!changed || isRationale(changed) || isOutcome(changed)) return;
    const group = groupOfKey.get(key);
    const draft = fieldValues();
    for (const { definition, input, digests } of records) {
      if (definition.recorded !== group) continue;
      const ids = recordWritten(current?.type ?? '', definition, draft) ? relatedIds(store.model(), editingId, definition.relationship) : [];
      input.value = recordOf(ids);
      digests.value = digestsOf(store.model(), ids);
    }
  }

  /**
   * The draft as the controls show it. A control under a group hidden by
   * its condition is left out, so what waits on it follows. A control on
   * another tab is shown, only elsewhere, and is read like any other.
   */
  function fieldValues() {
    /** @type {Object<string, string>} */
    const values = {};
    for (const control of /** @type {NodeListOf<HTMLInputElement>} */ (body.querySelectorAll('[data-key]'))) {
      if (control.closest('.cell-group[hidden]')) continue;
      values[control.dataset.key] = control.value;
    }
    return values;
  }

  /**
   * The draft as a save commits it: the draft as shown, and the empty
   * value for every control under a hidden group, so what is not shown
   * is removed.
   */
  function savedValues() {
    const values = fieldValues();
    for (const control of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.cell-group[hidden] [data-key]'))) values[control.dataset.key] = '';
    return values;
  }

  /** The draft with what the type reads from the project, for the conditions waiting on the project's choice. */
  function draftValues() {
    return { ...(editingProject ? {} : projectReads(current?.type ?? 'PROJECT')), ...fieldValues() };
  }

  function renderHead(node, actions) {
    head.hidden = false;
    const parts = [];
    if (node.kind === 'entity') {
      const type = ENTITY_TYPES[node.type];
      parts.push(icon(TYPE_ICONS[node.type], type.pillar));
      parts.push(el('span', { className: 'subhead-kind', text: type.name }));
      parts.push(el('span', { className: 'mono designation', text: node.id }));
      const label = entityLabel(node);
      if (label) parts.push(el('span', { className: 'subhead-title', text: label }));
    } else {
      parts.push(icon(FOLDER_ICON));
      parts.push(el('span', { className: 'subhead-kind', text: 'Folder' }));
      parts.push(el('span', { className: 'subhead-title', text: node.name }));
    }
    head.appendChild(headName(parts));
    head.appendChild(el('div', { className: 'pane-head-actions' }, actions));
  }

  /**
   * A head's name from its parts, carrying the whole of it, kind,
   * identifier and name, as the browser's tooltip on hover while the
   * name is cut short or the kind is hidden by a short head.
   * @param {Array<Node>} parts
   * @returns {HTMLElement}
   */
  function headName(parts) {
    const name = el('div', { className: 'pane-head-name' }, parts);
    name.addEventListener('pointerenter', () => {
      const title = name.querySelector('.subhead-title');
      const kind = /** @type {HTMLElement|null} */ (name.querySelector('.subhead-kind'));
      const cut = (title !== null && title.scrollWidth > title.clientWidth) || (kind !== null && kind.offsetParent === null);
      if (cut) name.title = parts.map((part) => part.textContent).filter(Boolean).join(' ');
      else name.removeAttribute('title');
    });
    return name;
  }

  /**
   * One attribute as a cell: its name over its value, or, in an edit,
   * over its field, two cells to a row, a multiline one taking the row
   * to itself. Every cell has the one shape in either mode, so nothing
   * moves between them.
   * @param {Object} definition
   * @param {Object<string, string>} values
   * @param {boolean} editing
   */
  function fieldCell(definition, values, editing, alone = false) {
    const value = values[definition.key];
    const held = editing ? control(definition, value ?? '', values) : valueNode(definition, value, values);
    const parts = [nameNode(definition, editing), held];
    if (editing && hasNote(current?.type ?? '', definition.key)) {
      const note = el('p', { className: 'field-note' });
      const show = (draft) => {
        note.textContent = fieldNote(current?.type ?? '', definition.key, draft);
        note.hidden = note.textContent === '';
      };
      show(values);
      refreshers.push(() => show(fieldValues()));
      parts.push(note);
    }
    return el('div', { className: takesRow(definition, alone) ? 'cell tall' : 'cell', attributes: { 'data-cell': definition.key } }, parts);
  }

  /**
   * What a type reads from the project: the project's value of every
   * key a group of the type waits on without the type defining it, so
   * the groups waiting on the project's choice stand or fall
   * by it in either mode.
   * @param {string} code
   * @returns {Object<string, string>}
   */
  function projectReads(code) {
    const own = new Set(attributesFor(code).map((definition) => definition.key));
    const attributes = store.model().attributes;
    return Object.fromEntries(
      groupsOf(code)
        .filter((group) => group.when && !own.has(group.when.key))
        .map((group) => [group.when.key, attributes[group.when.key] ?? ''])
    );
  }

  /**
   * A group's name over its cell, a rating's, or its slot's, with the
   * glyph where the name carries help on every type.
   * @param {string} name
   * @param {string} key  what the tooltip's id is made of
   * @param {string|null} [forId]  the control the name labels in an edit
   * @param {string} [help]  the help shown, the shared name's unless given
   */
  function groupNameNode(name, key, forId = null, help = SHARED_HELP[name]) {
    const text = forId ? el('label', { text: name, attributes: { for: forId } }) : el('span', { text: name });
    return el('div', { className: 'cell-name' }, [text, ...(help ? [helpTip(key, name, help)] : [])]);
  }

  /**
   * A cell's name: a label for the field in an edit, plain text in view,
   * and the information glyph with the definition's help where it has
   * any, or the help its name carries on every type.
   */
  function nameNode(definition, editing) {
    const text = editing
      ? el('label', { text: definition.name, attributes: { for: `field-${definition.key}` } })
      : el('span', { text: definition.name });
    const help = definition.help ?? SHARED_HELP[definition.name];
    return el('div', { className: 'cell-name' }, [text, ...(help ? [helpTip(definition.key, definition.name, help)] : [])]);
  }

  /** Whether an attribute takes a row to itself: the title, a multiline, a hyperlink, a set, a table, a drawing, and a record standing alone in its group. */
  const takesRow = (definition, alone = false) =>
    definition.key === 'title' || definition.key === 'name' || definition.kind === 'multiline' || definition.kind === 'hyperlink' || definition.kind === 'set' || definition.kind === 'table' || definition.kind === 'drawing' || (definition.kind === 'entities' && alone);

  /**
   * Carbon's icon tooltip on a name: the information glyph as a small
   * focusable button, its text shown on hover or focus and dismissed
   * with Escape.
   * @param {string} key  what the help is about, for the tooltip's id
   * @param {string} about  its name, for the button's label
   * @param {string} text
   */
  function helpTip(key, about, text) {
    const id = `help-${key}`;
    const tip = el('span', { className: 'tooltip', text, attributes: { role: 'tooltip', id } });
    const trigger = el(
      'button',
      { className: 'help-trigger', attributes: { type: 'button', 'aria-label': `About the ${about.toLowerCase()}`, 'aria-describedby': id } },
      [icon('i-information'), tip]
    );
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') trigger.blur();
    });
    return trigger;
  }

  /**
   * The identifier as the first cell: generated and read only, so it is
   * in the field's read-only state in either mode, beside the reference,
   * its help on the glyph beside its name.
   * @param {string} id
   */
  function identifierCell(id) {
    return el('div', { className: 'cell' }, [
      el('div', { className: 'cell-name' }, [el('span', { text: 'Identifier' }), helpTip('identifier', 'identifier', SHARED_HELP.Identifier)]),
      el('div', { className: 'cell-value mono', text: id }),
    ]);
  }

  /**
   * A value as the view mode shows it: a choice as a tag, a followable
   * hyperlink as a link in a new tab, a multiline value as prose keeping
   * its breaks, anything else as its text, an unset value as the dash,
   * except a table or a drawing, which say there is none in words.
   * @param {import('./attributes.js').AttributeDefinition} definition
   * @param {string|undefined} value
   */
  function valueNode(definition, value, values = {}) {
    if (definition.kind === 'drawing') return drawingCell({ value, editing: false, definition, dialogs, subject });
    if (definition.kind === 'entities') return entitiesNode(definition, value ?? '', values, definition.key);
    if (definition.kind === 'table') {
      const rows = tableRows(definition, value ?? '');
      if (rows.length === 0) return el('p', { className: 'cell-none', text: `No ${definition.name.toLowerCase()}.` });
      return el('div', { className: 'cell-table' }, [
        tableOf(definition, rows.map((row) => row.map((cell, c) => tableCell(definition.columns[c], cell)))),
      ]);
    }
    if (value === undefined || value === '') return el('div', { className: 'cell-value empty', text: '–' });
    if (definition.kind === 'choice') return el('div', { className: 'cell-value' }, [el('span', { className: 'tag', text: value })]);
    if (definition.kind === 'set') {
      const chosen = setValues(definition, value);
      if (chosen.length === 0) return el('div', { className: 'cell-value empty', text: '–' });
      return el('div', { className: 'cell-value tags' }, chosen.map((item) => el('span', { className: 'tag', text: item })));
    }
    if (definition.kind === 'hyperlink' && linkable(value)) {
      const address = value.trim();
      return el('div', { className: 'cell-value' }, [el('a', { text: address, attributes: { href: address, target: '_blank', rel: 'noopener noreferrer' } })]);
    }
    return el('div', { className: definition.kind === 'multiline' ? 'cell-value prose' : 'cell-value', text: value });
  }



  /**
   * A record of entities as tags, each its identifier with its label
   * in the tooltip, one since unlinked wearing the warning glyph and
   * one since deleted the error glyph, the tooltip saying which, and a
   * line beneath saying the record no longer matches where either
   * stands; the dash where the record is empty.
   * Until the group that writes the record holds a value, nothing was
   * recorded, and the field shows what is related now, unmarked.
   * @param {import('./attributes.js').AttributeDefinition} definition
   * @param {string} value
   * @param {Object<string, string>} values  the entity's, or the draft's
   * @param {string|null} [tipKey]
   */
  function entitiesNode(definition, value, values, tipKey = null) {
    const written = recordWritten(current?.type ?? '', definition, values);
    const model = store.model();
    const subject = current?.id ?? null;
    const states = written
      ? recordedStates(value, model, subject, definition.relationship, values[digestKeyOf(definition)])
      : (subject === null ? [] : relatedIds(model, subject, definition.relationship)).map((id) => ({ id, label: entityLabel(/** @type {import('./model.js').Entity} */ (nodeOf(model, id))), state: /** @type {const} */ ('linked') }));
    if (states.length === 0) return el('div', { className: 'cell-value empty', text: '–' });
    const glyph = (state) => {
      const held = icon(state === 'added' ? 'i-information' : state === 'changed' ? 'i-warning-circle' : 'i-error');
      held.classList.add('status-icon');
      return held;
    };
    const words = staleText();
    const tags = states.map(({ id, label, state }, i) =>
      tooltipTag(
        state === 'linked' ? 'tag' : `tag ${state}`,
        [...(state === 'linked' ? [] : [glyph(state)]), el('span', { text: id })],
        { caption: id, main: label === id ? '' : label, note: state === 'linked' ? '' : words[state] },
        i,
        tipKey,
        tipKey !== null && state !== 'deleted' ? () => onSelect(id) : null
      )
    );
    return el('div', { className: 'cell-value tags' }, tags);
  }

  /**
   * Carbon's inline notification where a changed record puts a tab in
   * question: for every record that no longer matches, the warning kind
   * with what changed and what to review, standing under the cells of
   * the tab its group stands on, the tags in the record's cell wearing
   * each entity's state, with the mark that reviews it as the messages
   * table carries it, and nothing for a record that still matches.
   * @param {Object<string, string>} values  the entity's, or the draft's
   */
  function placeNotices(values) {
    for (const stale of body.querySelectorAll('.cells .notice')) stale.remove();
    const subject = current?.id ?? null;
    for (const definition of definitionOfKey.values()) {
      if (definition.kind !== 'entities' || !definition.recorded) continue;
      if (!recordWritten(current?.type ?? '', definition, values)) continue;
      const grid = panelOfGroup.get(definition.recorded);
      if (!grid) continue;
      for (const entry of recordedStates(values[definition.key] ?? '', store.model(), subject, definition.relationship, values[digestKeyOf(definition)])) {
        if (entry.state === 'linked') continue;
        const review = tooltipOn(el('button', { className: 'icon-button neutral', attributes: { type: 'button' } }, [icon('i-checkmark')]), 'Mark reviewed', { align: 'end', label: `Mark ${entry.id} reviewed` });
        review.addEventListener('click', () => {
          if (mode === 'edit') {
            const record = records.find((held) => held.definition.key === definition.key);
            if (!record) return;
            const reviewed = reviewedRecord({ record: record.input.value, digests: record.digests.value }, store.model(), editingId, definition.relationship, entry.id);
            record.input.value = reviewed.record;
            record.digests.value = reviewed.digests;
            record.input.dispatchEvent(new Event('input', { bubbles: true }));
          } else if (current) {
            onReview(current.id, definition, entry.id);
          }
        });
        grid.append(notice(kindOf(entry.state), eventText(entry), '', { actions: [review], role: 'status' }));
      }
    }
  }

  /** Every group name under a group, itself first. */
  const namesIn = (group) => [group.name, ...(group.groups ?? []).flatMap(namesIn)];

  /** The cells of a run of definitions. */
  function cellsOf(definitions, values, editing) {
    return definitions.map((definition) => fieldCell(definition, values, editing));
  }

  /** Whether a group is a rating: it closes on a computed attribute, and is rated in a dialog. */
  const isRating = (group) => group.attributes.some(isOutcome);



  /**
   * A slot's holder: the cell shown while no variant of the slot holds,
   * saying that nothing is chosen for the attribute they wait on, as a
   * disabled field in an edit.
   */
  function slotHolder(code, variants, values, editing) {
    const [first] = variants;
    const leader = leaderOf(code, first.when.key);
    const text = `No ${(leader?.name ?? first.when.key).toLowerCase()} chosen`;
    const tall = variants.some((variant) => !isRating(variant) && variant.attributes.length === 1 && takesRow(variant.attributes[0], true));
    const cell = el('div', { className: tall ? 'cell tall' : 'cell' }, [
      groupNameNode(first.name, `slot-${first.when.key}-${first.name.toLowerCase().replaceAll(' ', '-')}`, null, SHARED_HELP[first.name] ?? (first.attributes.length === 1 ? first.attributes[0].help : undefined)),
      editing
        ? el('div', { className: 'field-input placeholder', text, attributes: { 'aria-disabled': 'true' } })
        : el('div', { className: 'cell-value empty', text }),
    ]);
    const shown = (draft) => !variants.some((variant) => groupShown(variant, draft));
    cell.hidden = !shown(values);
    conditionals.push({ held: cell, shown });
    return cell;
  }

  /**
   * A group's cells into a grid: a rating as its cell; otherwise a legend
   * where the group is named within its tab and holds more than one
   * attribute, its own cells, and its sub-groups in their order, after
   * the last of its attributes any of them waits on, or after all its
   * attributes when none does. A group waiting on a condition is wrapped
   * and shown or hidden as one; sub-groups sharing a name and a condition's
   * attribute are one slot, given its holder after the last of them
   * unless one of them waits on nothing chosen and so stands in for it.
   */
  function groupInto(grid, code, group, values, editing, named) {
    const target = group.when ? el('div', { className: 'cell-group' }) : grid;
    if (isRating(group)) {
      target.appendChild(ratingCell({ group, values, editing, dialogs, nameNode: groupNameNode, fieldValues, refreshers, body }));
    } else {
      if (named && group.attributes.length > 1) target.appendChild(el('div', { className: 'cell-legend', text: group.name }));
      const subs = group.groups ?? [];
      const keys = new Set(group.attributes.map((held) => held.key));
      const anchorOf = (sub) => {
        const key = sub.after ?? sub.when?.key ?? null;
        return keys.has(key) ? key : null;
      };
      const placed = new Set();
      const placeAfter = (key) => {
        for (const sub of subs) {
          if (placed.has(sub) || anchorOf(sub) !== key) continue;
          placed.add(sub);
          groupInto(target, code, sub, values, editing, true);
          if (!sub.when) continue;
          const variants = subs.filter((held) => held.when && held.name === sub.name && held.when.key === sub.when.key);
          if (variants.at(-1) === sub && !variants.some((held) => held.when.value === '')) target.appendChild(slotHolder(code, variants, values, editing));
        }
      };
      for (const definition of group.attributes) {
        target.appendChild(fieldCell(definition, values, editing, group.attributes.length === 1));
        placeAfter(definition.key);
      }
      placeAfter(null);
    }
    if (target !== grid) {
      target.hidden = !groupShown(group, values);
      conditionals.push({ held: target, shown: (draft) => groupShown(group, draft), group });
      grid.appendChild(target);
    }
  }

  /**
   * A type's attributes on the surface: the identifier, then its own
   * cells on the first tab, named for the type, and each group tagged
   * tab on a tab of its own. The tab bar stands still under the head
   * while the cells scroll.
   * @param {string} id
   * @param {string} code
   * @param {Object<string, string>} stored  the values the surface shows or edits
   * @param {boolean} editing
   * @param {{ bulk?: boolean, into?: HTMLElement }} [options]  a bulk edit's empty form, or a container other than the body
   */
  function mount(id, code, stored, editing, options = {}) {
    const into = options.into ?? body;
    const type = typeOf(code) ?? { attributes: [], groups: [] };
    const offered = options.bulk ? (definition) => definition.kind !== 'table' && definition.kind !== 'drawing' : () => true;
    panelOfGroup = new Map();
    groupOfKey = new Map(groupsOf(code).flatMap((group) => group.attributes.map((definition) => [definition.key, group.name])));
    definitionOfKey = new Map(groupsOf(code).flatMap((group) => group.attributes.map((definition) => [definition.key, definition])));
    const values = { ...stored, ...projectReads(code) };
    const lead = id === null ? fieldCell(PROJECT_FIELDS[0], values, editing) : identifierCell(id);
    const ahead = id === null ? NAME_AFTER : 0;
    const first = el('div', { className: 'cells' }, [...cellsOf(type.attributes.slice(0, ahead).filter(offered), values, editing), lead, ...cellsOf(type.attributes.slice(ahead).filter(offered), values, editing)]);
    const panels = [{ name: firstTabName(code), grid: first }];
    for (const held of type.groups) {
      const group = options.bulk ? { ...held, attributes: held.attributes.filter(offered) } : held;
      if (options.bulk && group.attributes.length === 0) continue;
      if (!group.tab) {
        groupInto(first, code, group, values, editing, true);
        for (const name of namesIn(group)) panelOfGroup.set(name, first);
        continue;
      }
      const grid = el('div', { className: 'cells' });
      groupInto(grid, code, group, values, editing, false);
      for (const name of namesIn(group)) panelOfGroup.set(name, grid);
      panels.push({ name: group.name, grid });
    }
    if (panels.length > 1) into.appendChild(tabBar(code, panels));
    into.appendChild(el('div', { className: 'form' }, panels.map((panel) => panel.grid)));
    placeNotices(values);
    if (editing) refreshers.push(() => placeNotices(fieldValues()));
  }

  /**
   * Carbon's tabs over the panels: the one chosen for the type this
   * session selected, the others reached by click or arrow key. Choosing
   * shows the panel in place, no re-render, so an open edit is left
   * alone, and records the choice for the type.
   */
  function tabBar(code, panels) {
    const chosen = store.tabOf(code);
    let selected = Math.max(0, panels.findIndex((panel) => panel.name === chosen));
    const bar = el('div', { className: 'tabs', attributes: { role: 'tablist', 'aria-label': 'Attribute groups' } });
    const tabs = panels.map((panel, i) => {
      const id = `tab-${code.toLowerCase()}-${i}`;
      const tab = el('button', {
        className: 'tab',
        text: panel.name,
        attributes: { type: 'button', role: 'tab', id, 'aria-controls': `${id}-panel` },
      });
      panel.grid.setAttribute('role', 'tabpanel');
      panel.grid.setAttribute('id', `${id}-panel`);
      panel.grid.setAttribute('aria-labelledby', id);
      tab.addEventListener('click', () => select(i, true));
      return tab;
    });
    const show = () => {
      tabs.forEach((tab, j) => {
        tab.setAttribute('aria-selected', String(selected === j));
        tab.tabIndex = selected === j ? 0 : -1;
        panels[j].grid.hidden = selected !== j;
      });
      if (tabs[selected]) /** @type {any} */ (bar).reveal?.(tabs[selected]);
    };
    function select(i, focus) {
      selected = i;
      show();
      if (focus) tabs[i].focus();
      store.setTab(code, panels[i].name);
    }
    tabKeys(bar, (i) => select(i, true));
    for (const tab of tabs) bar.appendChild(tab);
    const strip = scrollingTabs(bar);
    show();
    return strip;
  }

  /**
   * Show or hide each conditional in document order, reading the draft
   * afresh for each: a group hidden by one condition drops out of the
   * draft the next reads, so what waits on it follows.
   */
  function followConditions() {
    for (const { held, shown } of conditionals) held.hidden = !shown(draftValues());
  }

  /**
   * What a save would remove: the groups hidden while still holding
   * values, by name and the value they stood under, in document order;
   * a group that stood under nothing chosen names the attribute instead.
   */
  function removals() {
    const leaderName = (key) => (leaderOf(current?.type ?? 'PROJECT', key)?.name ?? key).toLowerCase();
    return conditionals
      .filter(({ held, group }) => group && held.hidden && [.../** @type {NodeListOf<HTMLInputElement>} */ (held.querySelectorAll('[data-key]'))].some((control) => control.value.trim() !== ''))
      .map(({ group }) => ({ name: group.name, value: group.when.value || `no ${leaderName(group.when.key)}` }));
  }

  /**
   * The head's one action as Carbon's ghost button with a label and its
   * icon after it, found by its word and quiet beside the other heads'
   * icons, the accessible name saying what it acts on, and no tooltip,
   * a labelled button needing none.
   * @param {string} label
   * @param {string} text
   * @param {() => void} onPick
   */
  function headEdit(label, text, onPick) {
    const button = el('button', { className: 'ghost-button ghost-label', attributes: { type: 'button', 'aria-label': label } }, [el('span', { text }), icon('i-edit')]);
    button.addEventListener('click', onPick);
    return button;
  }

  function headButton(label, onPick, iconId = null) {
    const button = el(
      'button',
      { className: 'ghost-button', attributes: { type: 'button' } },
      [...(iconId ? [icon(iconId)] : []), el('span', { text: label })]
    );
    button.addEventListener('click', onPick);
    return button;
  }

  /**
   * Save and Cancel in the head, exactly as the relationship pane's Done
   * and Cancel sit in its head: primary and ghost at the head's 32px.
   */
  function saveCancel(onSavePick) {
    const save = el('button', { className: 'form-button button-primary', text: 'Save', attributes: { type: 'button' } });
    save.addEventListener('click', onSavePick);
    const cancel = el('button', { className: 'form-button button-secondary', text: 'Cancel', attributes: { type: 'button' } });
    cancel.addEventListener('click', onCancel);
    return [cancel, save];
  }

  /** The project head: its icon, its kind, and its name as it stands. */
  function projectHeadName() {
    const label = projectLabel(store.model());
    return headName([
      icon(PROJECT_ICON),
      el('span', { className: 'subhead-kind', text: 'Project' }),
      label
        ? el('span', { className: 'subhead-title', text: label })
        : el('span', { className: 'subhead-title untitled', text: 'Untitled' }),
    ]);
  }

  /** The values the project's fields edit: the name, from the model itself, and the project's attributes. */
  function projectValues() {
    return { name: store.model().name, ...store.model().attributes };
  }

  function control(definition, value, values = {}) {
    if (definition.kind === 'multiline') {
      const area = el('textarea', {
        className: 'field-input',
        attributes: { 'data-key': definition.key, rows: '4', id: `field-${definition.key}` },
      });
      area.value = value;
      return area;
    }
    if (definition.kind === 'choice') {
      const choices = definition.values ?? [];
      const select = el('select', {
        className: choices.some((choice) => choice.length > 16) ? 'field-input wide' : 'field-input',
        attributes: { 'data-key': definition.key, id: `field-${definition.key}` },
      });
      select.appendChild(el('option', { text: '–', attributes: { value: '' } }));
      for (const option of choiceOptions(definition, value)) {
        select.appendChild(el('option', { text: option.outside ? `${option.value} (not an option)` : option.value, attributes: { value: option.value } }));
      }
      select.value = typeof value === 'string' ? value : '';
      return select;
    }
    if (definition.kind === 'set') {
      const chosen = new Set(setValues(definition, value));
      const hidden = el('input', { attributes: { type: 'hidden', 'data-key': definition.key } });
      const count = el('span', { className: 'tag count' });
      const text = el('span', { className: 'multiselect-text' });
      const field = el(
        'button',
        { className: 'field-input multiselect', attributes: { type: 'button', id: `field-${definition.key}`, 'aria-haspopup': 'listbox', 'aria-expanded': 'false' } },
        [count, text]
      );
      const show = () => {
        hidden.value = joinSet(definition, chosen);
        count.textContent = String(chosen.size);
        count.hidden = chosen.size === 0;
        text.textContent = hidden.value === '' ? '–' : setValues(definition, hidden.value).join(', ');
        text.classList.toggle('empty', hidden.value === '');
      };
      show();
      field.addEventListener('click', () => {
        if (!overlay) return;
        openMultiSelect({
          overlay,
          anchor: field,
          label: definition.name,
          options: definition.values ?? [],
          chosen,
          onChange: () => {
            show();
            hidden.dispatchEvent(new Event('input', { bubbles: true }));
          },
        });
      });
      return el('div', { className: 'multiselect-field' }, [field, hidden]);
    }
    if (definition.kind === 'number') {
      const input = el('input', {
        className: 'field-input',
        attributes: {
          'data-key': definition.key,
          type: 'number',
          id: `field-${definition.key}`,
          ...(definition.min === undefined ? {} : { min: String(definition.min) }),
          ...(definition.max === undefined ? {} : { max: String(definition.max) }),
        },
      });
      input.value = value;
      return input;
    }
    if (definition.kind === 'table') return tableControl(definition, value);
    if (definition.kind === 'drawing') return drawingCell({ value, editing: true, definition, dialogs, store, surface: drawingSurface, subject });
    if (definition.kind === 'entities') {
      const hidden = el('input', { attributes: { type: 'hidden', 'data-key': definition.key, id: `field-${definition.key}` } });
      hidden.value = value;
      const shown = el('div', { className: 'field-static' });
      const show = (held, draft) => {
        shown.textContent = '';
        shown.appendChild(entitiesNode(definition, held, draft));
      };
      show(value, values);
      refreshers.push(() => show(hidden.value, fieldValues()));
      const digests = el('input', { attributes: { type: 'hidden', 'data-key': digestKeyOf(definition) } });
      digests.value = values[digestKeyOf(definition)] ?? '';
      records.push({ definition, input: hidden, digests });
      return el('div', { className: 'field-held' }, [shown, hidden, digests]);
    }
    const input = el('input', {
      className: 'field-input',
      attributes: {
        'data-key': definition.key,
        type: definition.kind === 'hyperlink' ? 'url' : definition.kind === 'date' ? 'date' : 'text',
        id: `field-${definition.key}`,
      },
    });
    input.value = value;
    return input;
  }



  /** The project, on the standard surface: its tabs, view fields and Edit. */
  /**
   * Several rows selected: the head names the set by type and count, the
   * body says what to do to see one.
   */
  function renderManyView() {
    const ids = store.selected();
    const types = new Set(ids.map((id) => nodeOf(store.model(), id)).map((node) => (node?.kind === 'entity' ? node.type : 'folder')));
    const one = types.size === 1 && !types.has('folder');
    const kind = one ? ENTITY_TYPES[[...types][0]].name : 'Selection';
    head.hidden = false;
    head.appendChild(headName([el('span', { className: 'subhead-kind', text: kind }), el('span', { className: 'subhead-title', text: `${ids.length} selected` })]));
    if (one) {
      const editMany = headEdit(`Edit ${ids.length} selected`, `Edit ${ids.length} selected`, onAction ? () => onAction('edit') : beginEdit);
      editMany.disabled = store.mode() !== null;
      head.appendChild(el('div', { className: 'pane-head-actions' }, [editMany]));
      body.appendChild(emptyState(`${ids.length} ${ENTITY_TYPES[[...types][0]].name.toLowerCase()}s selected`, 'Edit opens one form for all of them. What you fill is set on each, and what you leave empty stays as each one has it.'));
    } else {
      const counts = [...types].map((type) => `${ids.filter((id) => (nodeOf(store.model(), id)?.kind === 'entity' ? /** @type {import('./model.js').Entity} */ (nodeOf(store.model(), id)).type : 'folder') === type).length} ${type === 'folder' ? 'folder' : ENTITY_TYPES[type].name.toLowerCase()}`);
      body.appendChild(emptyState('Not one type', `${counts.join(', ')} selected. Edit works on entities of one type. Delete, Cut and Copy work on all of them.`));
    }
  }

  function renderProjectView() {
    head.hidden = false;
    head.appendChild(projectHeadName());
    const editProject = headEdit('Edit project', 'Edit project', beginEdit);
    editProject.disabled = store.mode() !== null;
    head.appendChild(el('div', { className: 'pane-head-actions' }, [editProject]));
    mount(null, 'PROJECT', projectValues(), false);
  }

  function renderProjectEdit() {
    head.hidden = false;
    head.appendChild(projectHeadName());
    head.appendChild(el('div', { className: 'pane-head-actions' }, saveCancel(save)));
    mount(null, 'PROJECT', projectValues(), true);
    followConditions();
  }

  function renderView(node) {
    current = node;
    const back = store.viewReturn();
    const actions = [headEdit('Edit entity', 'Edit entity', beginEdit)];
    actions[0].disabled = store.mode() !== null;
    if (back !== null && back.rowId === node.id) actions.unshift(headButton(`Back to ${back.name}`, onReturn));
    renderHead(node, actions);
    mount(node.id, node.type, node.attributes, false);
  }

  /**
   * Save the open draft as the form's Save button does, the project's or
   * an entity's: the removal question first where a save clears values,
   * then the save itself.
   * @returns {Promise<boolean>} whether the draft was applied and the edit ended
   */
  async function save() {
    if (mode !== 'edit') return false;
    if (bulk !== null) {
      const filled = Object.fromEntries(Object.entries(fieldValues()).filter(([, value]) => value !== ''));
      if ((await onSaveMany(bulk.code, bulk.ids, filled)) === false) return false;
      endEdit();
      return true;
    }
    if (editingProject) {
      if ((await onSaveProject(savedValues())) === false) return false;
      endEdit();
      return true;
    }
    const removed = removals();
    if (removed.length > 0 && !(await onRemoval(removed))) return false;
    if (onSave(editingId, savedValues()) === false) return false;
    endEdit();
    return true;
  }

  /**
   * An entity shown as the view mode shows it, tabs and every field,
   * into a container of the caller's, for the library's preview. The
   * entity is not the project's, so a record of related entities shows
   * the dash and no notice is placed.
   * @param {import('./model.js').Entity} node
   * @param {HTMLElement} into
   */
  function showEntity(node, into) {
    current = null;
    mount(node.id, node.type, node.attributes, false, { into });
  }

  /**
   * A project's tabs and fields read into a container, as the project
   * view shows the open project, for a project previewed from a file.
   * @param {import('./model.js').Model} model
   * @param {HTMLElement} into
   */
  function showProject(model, into) {
    current = null;
    mount(null, 'PROJECT', { name: model.name, ...model.attributes }, false, { into });
  }

  function renderEdit(node) {
    current = node;
    renderHead(node, saveCancel(save));
    mount(node.id, node.type, node.attributes, true);
    followConditions();
  }

  function render() {
    const id = store.selection();
    const node = nodeOf(store.model(), id);

    if (mode === 'edit') {
      if (bulk !== null && store.selected().join() === bulk.ids.join()) return;
      if (bulk === null && editingProject && id === null && store.hasProject()) return;
      if (bulk === null && !editingProject && id === editingId && node && node.kind === 'entity') return;
      mode = 'view';
      editingId = null;
      editingProject = false;
      bulk = null;
      store.setEditing(false);
    }

    if (store.libraryOpen() && store.hasProject()) return;
    head.textContent = '';
    body.textContent = '';
    refreshers = [];
    conditionals = [];
    records = [];
    if (!store.hasProject()) {
      head.hidden = true;
      body.appendChild(landing(onAction));
      return;
    }
    if (store.selected().length > 1) {
      renderManyView();
      return;
    }
    if (!node) {
      renderProjectView();
      return;
    }
    if (node.kind === 'folder') {
      renderHead(node, [headEdit('Rename folder…', 'Rename folder', onRename)]);
      body.appendChild(
        emptyState('Folder', 'A folder groups entities in the navigator and has no attributes.')
      );
      return;
    }
    renderView(node);
  }

  function beginEdit() {
    if (store.mode() !== null) return;
    const id = store.selection();
    const node = nodeOf(store.model(), id);
    if (id === null && store.hasProject()) {
      mode = 'edit';
      editingProject = true;
      head.textContent = '';
      body.textContent = '';
      renderProjectEdit();
        store.setEditing(true);
    } else if (node && node.kind === 'entity') {
      mode = 'edit';
      editingId = id;
      head.textContent = '';
      body.textContent = '';
      renderEdit(node);
        store.setEditing(true);
    } else {
      return;
    }
    focusFirstField();
  }

  /** The first field of the open tab takes the focus, the form staying where it is, so a field in the right-hand column does not scroll the form sideways. */
  function focusFirstField() {
    /** @type {HTMLElement|null} */ (body.querySelector('.cells:not([hidden]) [data-key]:not([type="hidden"])'))?.focus({ preventScroll: true });
  }

  function endEdit() {
    mode = 'view';
    editingId = null;
    editingProject = false;
    bulk = null;
    store.setEditing(false);
    render();
  }

  /**
   * Open the bulk edit: the type's form with every field empty for the
   * entities named, Save setting what is filled on all of them.
   * @param {string} code
   * @param {string[]} ids
   */
  function beginBulkEdit(code, ids) {
    if (store.mode() !== null) return;
    mode = 'edit';
    editingId = null;
    editingProject = false;
    bulk = { code, ids: [...ids] };
    head.textContent = '';
    body.textContent = '';
    current = null;
    head.hidden = false;
    head.appendChild(headName([el('span', { className: 'subhead-kind', text: ENTITY_TYPES[code].name }), el('span', { className: 'subhead-title', text: `${ids.length} selected` })]));
    const [cancel, saveButton] = saveCancel(save);
    saveButton.textContent = `Save for ${ids.length}`;
    head.appendChild(el('div', { className: 'pane-head-actions' }, [cancel, saveButton]));
    mount(`${ids.length} selected`, code, {}, true, { bulk: true });
    followConditions();
    store.setEditing(true);
    focusFirstField();
  }

  /**
   * Whether an unconfirmed change is open: the question the flows ask the
   * confirm/discard dialog about.
   */
  function hasUnconfirmedEdit() {
    if (mode !== 'edit') return false;
    if (bulk !== null) return Object.values(fieldValues()).some((value) => value !== '');
    if (editingProject) {
      if (!store.hasProject()) return false;
      return draftChanged([...PROJECT_FIELDS, ...attributesFor('PROJECT')], projectValues(), fieldValues());
    }
    const node = nodeOf(store.model(), editingId);
    if (!node || node.kind !== 'entity') return false;
    return draftChanged(attributesFor(node.type), node.attributes, fieldValues());
  }

  // Escape while a draft is open belongs to the editor, not the overlay:
  // it asks to leave the edit, and it must not fall through to whatever
  // stands above the page.
  for (const surface of [head, body]) {
    surface.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || mode !== 'edit') return;
      event.preventDefault();
      event.stopPropagation();
      onEscape(event);
    });
  }

  store.subscribe(render);
  render();

  /** Save the open edit as its Save button would, for the keys that mean save. */
  const submit = () => /** @type {HTMLElement|null} */ (head.querySelector('.form-button.button-primary'))?.click();

  return { render, beginEdit, beginBulkEdit, endEdit, hasUnconfirmedEdit, submit, save, showEntity, showProject, editing: () => mode === 'edit' };
}
