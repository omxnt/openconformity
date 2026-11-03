/**
 * The relationship pane: the selected entity's relationships as two
 * tables, Outgoing and Incoming, each behind a compact fold and both
 * sharing one fixed column skeleton so they can never misalign, or as
 * the neighbourhood graph, the pane's default view, behind a toggle in
 * the working header. Every row reads as the fact it records, the
 * subject standing in the source or the target column as the direction
 * has it, and carries the affordance to remove it.
 *
 * The table is also the picker: while the store holds a picker for this
 * pane's subject, each pick lands immediately as a provisional row in
 * its right place, pending-styled, its ambiguity choice inline, and
 * Done and Cancel sit in the pane head. The pane pins the picker's
 * subject: the selection may move while picking, the tables stay. All
 * of it is re-read from the model on every render; the chosen view is
 * store session state, one truth for the tabs here and the View
 * menu.
 */

import { nodeOf, relationshipsOf } from './model.js';
import { RELATIONSHIP_TYPES } from './metamodel.js';
import { pickerCandidates, pickedRows } from './relate.js';
import { formLabel, entityLabel, entityMatches } from './queries.js';
import { el, icon, tabKeys, tooltipTag, tooltipOn, scrollingTabs } from './dom.js';
import { findings, staleText, tabNameOf } from './records.js';
import { headIcon, headSearch, emptyState, entityParts } from './pane.js';

/**
 * The rows the list draws: per direction, the relationships grouped by
 * type in the order the model holds them, each with its far end resolved.
 * @param {import('./model.js').Model} model
 * @param {string|null} id
 * @returns {{ outgoing: Array<{ label: string, rows: Array<{ relationship: import('./model.js').Relationship, other: import('./model.js').Entity }> }>,
 *             incoming: Array<{ label: string, rows: Array<{ relationship: import('./model.js').Relationship, other: import('./model.js').Entity }> }> }}
 */
export function groupedRelationships(model, id) {
  const { outgoing, incoming } = relationshipsOf(model, id);
  const grouped = (relationships, farEnd) => {
    const groups = [];
    const held = new Map();
    for (const relationship of relationships) {
      if (!held.has(relationship.type)) {
        const group = { label: RELATIONSHIP_TYPES[relationship.type].label, rows: [] };
        held.set(relationship.type, group);
        groups.push(group);
      }
      held.get(relationship.type).rows.push({
        relationship,
        other: /** @type {import('./model.js').Entity} */ (nodeOf(model, farEnd(relationship))),
      });
    }
    return groups;
  };
  return {
    outgoing: grouped(outgoing, (relationship) => relationship.target),
    incoming: grouped(incoming, (relationship) => relationship.source),
  };
}

/**
 * The table's rows, in the order the grouping ruled: outgoing before
 * incoming, each direction's relationships grouped by type in model
 * order, every row carrying its far end resolved.
 * @param {import('./model.js').Model} model
 * @param {string|null} id
 * @returns {Array<{ direction: 'outgoing'|'incoming', label: string,
 *                   relationship: import('./model.js').Relationship, other: import('./model.js').Entity }>}
 */
export function relationshipRows(model, id) {
  const groups = groupedRelationships(model, id);
  const rows = [];
  for (const [direction, groupList] of /** @type {Array<['outgoing'|'incoming', typeof groups.outgoing]>} */ ([['outgoing', groups.outgoing], ['incoming', groups.incoming]])) {
    for (const group of groupList) {
      for (const { relationship, other } of group.rows) {
        rows.push({ direction, label: group.label, relationship, other });
      }
    }
  }
  return rows;
}

/**
 * What the two tables hold, real rows and provisional ones together: a
 * pick lands after the last row of its relationship group, or opens a
 * new group at its direction's end; a pick whose pair no longer admits
 * anything falls to the stale strip. Real rows carry their
 * relationship; pending rows carry their pick.
 * @param {import('./model.js').Model} model
 * @param {string|null} subjectId
 * @param {ReturnType<import('./store.js').createStore>['picker'] extends () => infer P ? P : never} picker
 * @returns {{ outgoing: Array<Object>, incoming: Array<Object>, stale: Array<Object> }}
 */
export function relationshipTables(model, subjectId, picker) {
  const tag = (row) => ({ ...row, kind: 'real', typeId: row.relationship.type });
  const real = relationshipRows(model, subjectId).map(tag);
  const tables = {
    outgoing: real.filter((row) => row.direction === 'outgoing'),
    incoming: real.filter((row) => row.direction === 'incoming'),
    stale: [],
  };
  if (picker === null || picker.subject !== subjectId) return tables;

  for (const pick of pickedRows(model, picker)) {
    const other = nodeOf(model, pick.id);
    if (!other || other.kind !== 'entity') continue;
    if (pick.form === null) {
      tables.stale.push({ kind: 'pending', direction: null, label: 'No longer possible', typeId: null, other, pick });
      continue;
    }
    const row = {
      kind: 'pending',
      direction: pick.form.direction,
      label: RELATIONSHIP_TYPES[pick.form.typeId].label,
      typeId: pick.form.typeId,
      other,
      pick,
    };
    const rows = tables[row.direction];
    let at = -1;
    rows.forEach((held, index) => {
      if (held.typeId === row.typeId) at = index;
    });
    if (at === -1) rows.push(row);
    else rows.splice(at + 1, 0, row);
  }
  return tables;
}

/**
 * One section's rows as the table presents them: filtered by the far
 * end's designation, its title, or the relationship label, then sorted
 * by the chosen column, or left in the grouped order while no sort is
 * chosen. Pending rows take part like the rest.
 * @param {Array<Object>} rows
 * @param {{ column: 'entity'|'relationship'|'source'|'target', direction: 'asc'|'desc' }|null} sort  source and target sort by what stands in that column, the subject on half the rows
 * @param {string} filter
 * @param {import('./model.js').Entity|null} [subject]  the entity the rows are about, which source and target need
 * @returns {Array<Object>}
 */
export function presentedRows(rows, sort, filter, subject = null) {
  const query = (filter ?? '').trim().toLowerCase();
  let held = rows;
  if (query !== '') {
    held = held.filter((row) => entityMatches(row.other, query) || row.label.toLowerCase().includes(query));
  }
  if (sort !== null) {
    const named = (entity) => {
      if (!entity) return '';
      const label = entityLabel(entity);
      return label ? `${entity.id}  ${label}` : entity.id;
    };
    const key =
      sort.column === 'relationship'
        ? (row) => row.label
        : sort.column === 'source'
          ? (row) => (row.direction === 'outgoing' ? named(subject) : named(row.other))
          : sort.column === 'target'
            ? (row) => (row.direction === 'outgoing' ? named(row.other) : named(subject))
            : (row) => named(row.other);
    held = [...held].sort((a, b) => key(a).localeCompare(key(b)) * (sort.direction === 'desc' ? -1 : 1));
  }
  return held;
}

/**
 * The messages as the pane's table shows them: the findings under the
 * head's filter, matched on the entity's identifier and label, the
 * record's name and the identifiers out of step, and under the chosen
 * sort, by the entity's identifier or the message; the model's order
 * otherwise.
 * @param {import('./records.js').Finding[]} found
 * @param {{ column: 'entity'|'message', direction: 'asc'|'desc' }|null} sort
 * @param {string} filter
 */
export function messageRows(found, sort, filter) {
  const needle = filter.trim().toLowerCase();
  const rows = found.filter((finding) => {
    if (needle === '') return true;
    const text = [finding.id, finding.label, finding.definition.name, finding.definition.recorded, finding.entry.id].join(' ').toLowerCase();
    return text.includes(needle);
  });
  if (sort === null) return rows;
  const keyOf = { entity: (finding) => finding.id, message: (finding) => finding.text }[sort.column];
  const sign = sort.direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => sign * keyOf(a).localeCompare(keyOf(b)));
}

/**
 * @param {Object} context
 * @param {ReturnType<import('./store.js').createStore>} context.store
 * @param {HTMLElement} context.head
 * @param {HTMLElement} context.body
 * @param {{ element: HTMLElement, render: (filter?: string) => void }} context.graph
 * @param {() => void} context.onAdd
 * @param {(subject: string, picks: Array<{ id: string, form: { typeId: string, direction: string }|null }>) => void} context.onDone
 * @param {(relationship: import('./model.js').Relationship) => void} context.onUnrelate
 * @param {(id: string) => void} context.onSelect
 * @param {(id: string, definition: Object, entryId: string) => void} [context.onReview]  an event on a record marked reviewed from its message
 * @param {() => boolean} context.addEnabled  the relate action's own enablement: no surface re-derives it
 */
export function createRelationshipsView({ store, head, body, graph, onAdd, onDone, onUnrelate, onSelect, onReview = () => {}, addEnabled }) {
  /**
   * The pane's own transients, gone with the visit: a sort per table, the
   * filter behind the head's magnifier, and each table's fold.
   * @type {{ outgoing: { column: string, direction: string }|null, incoming: { column: string, direction: string }|null }}
   */
  /** @type {{ outgoing: { column: 'entity'|'relationship', direction: 'asc'|'desc' }|null, incoming: { column: 'entity'|'relationship', direction: 'asc'|'desc' }|null }} */
  /** @type {{ column: 'source'|'relationship'|'target', direction: 'asc'|'desc' }|null} the list's sort, one for the one table */
  let listSort = null;
  let tableFilter = '';
  let searchOpen = false;

  const listHost = el('div', { className: 'rel-list' });
  const messagesHost = el('div', { className: 'rel-list' });
  /** @type {{ column: 'entity'|'message', direction: 'asc'|'desc' }|null} */
  let messagesSort = null;
  body.appendChild(listHost);
  body.appendChild(messagesHost);
  body.appendChild(graph.element);

  /**
   * The head's filter, on demand: a magnifier opens a compact field,
   * focused; Escape closes and clears, so does leaving it empty.
   */
  function searchControl() {
    const filterLabel = store.messagesOpen() ? 'Filter the messages' : 'Filter the relationships';
    return headSearch({
      open: searchOpen,
      label: filterLabel,
      value: tableFilter,
      onOpen: () => {
        searchOpen = true;
        render();
        /** @type {HTMLElement|null} */ (head.querySelector('.head-search'))?.focus();
      },
      onChange: (value) => {
        tableFilter = value;
        renderBody();
      },
      onClose: () => {
        searchOpen = false;
        tableFilter = '';
        render();
      },
    });
  }

  /** The chevron that collapses the pane to its head, or expands it again. */
  function collapseToggle() {
    const collapsed = store.relationshipsCollapsed();
    const toggle = headIcon(collapsed ? 'Show the relationships' : 'Hide the relationships', 'i-chevron-down', () => store.setRelationshipsCollapsed(!collapsed));
    toggle.classList.add('pane-collapse');
    toggle.setAttribute('aria-expanded', String(!collapsed));
    return toggle;
  }

  /**
   * The head: the view tabs, the filter, Add relationship or the picker's
   * Done and Cancel, and the collapse toggle. Idle, with no entity
   * selected, the head stays with its tabs live over the empty state,
   * and every other control but the collapse toggle is disabled, so the
   * layout holds and the controls stay in view. Collapsed, the head is
   * a bar holding the chevron alone, as the navigator's rail is. While
   * picking there is no chevron, since the pane does not fold until
   * Done or Cancel ends the picking. The tabs stand in a scrolling strip,
   * as every tab row does, kept where they were scrolled across a redraw
   * and moved only to show the chosen tab whole.
   * @param {boolean} picking
   * @param {boolean} [idle]
   */
  function renderHead(picking, idle = false) {
    const keptScroll = /** @type {any} */ (head.querySelector('.tabs'))?.heading?.() ?? 0;
    head.textContent = '';
    head.hidden = false;
    if (store.relationshipsCollapsed()) {
      head.appendChild(el('span', { className: 'toolbar-spacer' }));
      head.appendChild(el('div', { className: 'pane-head-actions' }, [collapseToggle()]));
      return;
    }

    const view = store.relationshipView();
    /** @type {Array<['graph'|'list'|'messages', string]>} */
    const views = [['graph', 'Graph'], ['list', 'List'], ['messages', 'Messages']];
    const tabs = el('div', { className: 'tabs head-tabs', attributes: { role: 'tablist', 'aria-label': 'Relationship view' } });
    for (const [value, label] of views) {
      const tab = el('button', {
        className: 'tab',
        text: label,
        attributes: { type: 'button', role: 'tab', 'aria-selected': String(view === value), tabindex: view === value ? '0' : '-1' },
      });
      // Messages stands down while picking, since it serves nothing under it.
      tab.disabled = picking && value === 'messages';
      tab.addEventListener('click', () => store.setRelationshipView(value));
      tabs.appendChild(tab);
    }
    {
      tabKeys(tabs, (i) => {
        if (/** @type {HTMLButtonElement} */ (tabs.children[i]).disabled) return;
        store.setRelationshipView(views[i][0]);
        /** @type {HTMLElement|null} */ (head.querySelector('.tab[aria-selected="true"]'))?.focus();
      });
    }
    head.appendChild(scrollingTabs(tabs));
    tabs.scrollLeft = keptScroll;
    const chosen = /** @type {HTMLElement|null} */ (tabs.querySelector('[aria-selected="true"]'));
    if (chosen) /** @type {any} */ (tabs).reveal(chosen);

    // The filter stands down with nothing selected, and while picking, since it filters the relationships the picking greys.
    const standsDown = (idle && view !== 'messages') || picking;
    if (picking && searchOpen) {
      searchOpen = false;
      tableFilter = '';
    }
    const search = standsDown ? headIcon('Filter the relationships', 'i-search', () => {}) : searchControl();
    if (standsDown) /** @type {HTMLButtonElement} */ (search).disabled = true;
    const actions = [search];
    if (picking) {
      const picked = store.picker().picks.length;
      actions.unshift(el('span', { className: 'head-count', text: picked === 0 ? 'Nothing picked' : `${picked} picked` }));
      const done = el('button', { className: 'form-button button-primary', text: 'Done', attributes: { type: 'button' } });
      done.disabled = store.picker().picks.length === 0;
      done.addEventListener('click', () => {
        const current = store.picker();
        if (current !== null && current.picks.length > 0) onDone(current.subject, current.picks);
      });
      const cancel = el('button', { className: 'form-button button-secondary', text: 'Cancel', attributes: { type: 'button' } });
      cancel.addEventListener('click', () => store.endPicking());
      actions.push(cancel, done);
    } else {
      const can = addEnabled();
      const add = headIcon('Add relationship', 'i-add-relationship', onAdd);
      add.disabled = !can;
      actions.push(add, collapseToggle());
    }
    head.appendChild(el('div', { className: 'pane-head-actions' }, actions));
  }

  /** The subject's own cell: its tinted icon, its text receding, you are here. */
  function subjectCell(subject) {
    return el('td', {}, [el('span', { className: 'cell-entity cell-subject' }, entityParts(subject))]);
  }

  /**
   * A real row: the recorded fact, selecting its far end. In the default
   * view it carries its unlink; while picking it recedes and the unlink
   * is withheld, removals happen in the default view only.
   */
  function realRow(row, subject, picking) {
    const { label, relationship, other } = row;
    const said = entityLabel(other);
    const rowElement = el('tr', {
      className: picking ? 'receded' : '',
      attributes: { tabindex: '0', 'aria-label': `Select ${other.id}${said ? `, ${said}` : ''}` },
    });
    rowElement.addEventListener('click', () => onSelect(other.id));
    rowElement.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      onSelect(other.id);
    });

    const otherCell = el('td', {}, [el('span', { className: 'cell-entity' }, entityParts(other))]);
    const relationshipCell = el('td', { className: 'rel-label', text: label });
    if (row.direction === 'outgoing') {
      rowElement.append(subjectCell(subject), relationshipCell, otherCell);
    } else {
      rowElement.append(otherCell, relationshipCell, subjectCell(subject));
    }

    if (picking) {
      rowElement.appendChild(el('td', { className: 'shrink' }));
      return rowElement;
    }
    const remove = tooltipOn(el('button', { className: 'icon-button', attributes: { type: 'button' } }, [icon('i-remove-relationship')]), 'Remove relationship', {
      align: 'end',
      label: `Remove the ${label} relationship with ${other.id}`,
    });
    remove.addEventListener('click', (event) => {
      event.stopPropagation();
      onUnrelate(relationship);
    });
    rowElement.appendChild(el('td', { className: 'shrink' }, [remove]));
    return rowElement;
  }

  /**
   * A provisional row: a pick where it will land, pending-styled, its
   * ambiguity choice inline, and the unpick where the unlink would be.
   */
  function pendingRow(row, subject) {
    const { other, pick } = row;
    const rowElement = el('tr', { className: 'pending' });

    const check = icon('i-checkmark');
    check.classList.add('pick-check');
    const otherCell = el('td', {}, [
      el('span', { className: 'cell-entity' }, [check, ...entityParts(other)]),
    ]);

    let relationshipCell;
    if (pick.ambiguous) {
      const choice = el('select', {
        className: 'field-input pending-choice',
        attributes: { 'aria-label': `Relationship for ${other.id}` },
      });
      pick.options.forEach((option, index) => {
        choice.appendChild(el('option', { text: formLabel(option), attributes: { value: String(index) } }));
      });
      const at = pick.options.findIndex(
        (option) => option.typeId === pick.form?.typeId && option.direction === pick.form?.direction
      );
      if (at >= 0) choice.value = String(at);
      choice.addEventListener('change', () => store.setPickChoice(other.id, pick.options[Number(choice.value)]));
      relationshipCell = el('td', { className: 'rel-label' }, [choice]);
    } else {
      relationshipCell = el('td', { className: 'rel-label', text: row.label });
    }

    if (row.direction === 'incoming') {
      rowElement.append(otherCell, relationshipCell, subjectCell(subject));
    } else {
      rowElement.append(subjectCell(subject), relationshipCell, otherCell);
    }

    const unpick = tooltipOn(el('button', { className: 'icon-button neutral', attributes: { type: 'button' } }, [icon('i-close')]), 'Unpick', { align: 'end', label: `Unpick ${other.id}` });
    unpick.addEventListener('click', () => store.togglePick(other.id));
    rowElement.appendChild(el('td', { className: 'shrink' }, [unpick]));
    return rowElement;
  }

  /** The arrow a sortable head carries: the direction while the column sorts, a blank of the same size otherwise, so the head keeps its width. */
  function sortArrow(sort, active) {
    const arrow = icon(active && sort.direction === 'desc' ? 'i-move-down' : 'i-move-up');
    if (!active) arrow.classList.add('blank');
    return arrow;
  }

  /** A column head that sorts the list by what stands in that column: none, ascending, descending, none. */
  function sortableHeader(label, column) {
    const sort = listSort;
    const active = sort !== null && sort.column === column;
    const header = el('th', {
      attributes: { 'aria-sort': active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none' },
    });
    const button = el('button', { className: 'th-sort', attributes: { type: 'button' } }, [el('span', { text: label }), sortArrow(sort, active)]);
    button.addEventListener('click', () => {
      if (!active) listSort = { column, direction: 'asc' };
      else if (sort.direction === 'asc') listSort = { column, direction: 'desc' };
      else listSort = null;
      renderBody();
    });
    header.appendChild(button);
    return header;
  }

  /**
   * The list as one table at the top of the pane: the outgoing rows
   * then the incoming, the subject standing in the source column on the
   * one and in the target column on the other, which is what tells the
   * directions apart.
   */
  function listTable(rows, subject, picking) {
    const headers = [sortableHeader('Source', 'source'), sortableHeader('Relationship', 'relationship'), sortableHeader('Target', 'target')];
    headers[2].classList.add('fill');
    return el('table', { className: 'table' }, [
      el('thead', {}, [el('tr', {}, [...headers, el('th', { className: 'shrink' })])]),
      el('tbody', {}, rows.map((row) => (row.kind === 'pending' ? pendingRow(row, subject) : realRow(row, subject, picking)))),
    ]);
  }

  /** The stale strip: picks the model no longer admits, closing the list. */
  function staleSection(rows, subject) {
    const held = el('div', { className: 'rel-section' }, [
      el('div', { className: 'rel-fold rel-fold-still', text: `No longer possible (${rows.length})` }),
    ]);
    held.appendChild(
      el('table', { className: 'table' }, [
        el('tbody', {}, rows.map((row) => pendingRow(row, subject))),
      ])
    );
    return held;
  }

  function renderList(subject, picker) {
    listHost.textContent = '';
    const picking = picker !== null;
    const tables = relationshipTables(store.model(), subject.id, picker);
    const empty = tables.outgoing.length === 0 && tables.incoming.length === 0 && tables.stale.length === 0;

    if (picking && pickerCandidates(store.model(), picker).size === 0) {
      listHost.appendChild(el('p', { className: 'picking-note', text: `Nothing in the model can take a relationship with ${subject.id} yet.` }));
    } else if (!picking && empty) {
      listHost.appendChild(
        addEnabled()
          ? emptyState('No relationships', `${subject.id} is not related to anything yet.`, { label: 'Add relationship', icon: 'i-add-relationship', onPick: onAdd })
          : emptyState('No relationships', `Nothing in the project can relate to ${subject.id} yet.`)
      );
      return;
    }

    const rows = presentedRows([...tables.outgoing, ...tables.incoming], listSort, tableFilter, subject);
    const stale = presentedRows(tables.stale, null, tableFilter);
    if (rows.length > 0) listHost.appendChild(listTable(rows, subject, picking));
    if (stale.length > 0) listHost.appendChild(staleSection(stale, subject));
    if (!empty && rows.length + stale.length === 0) {
      listHost.appendChild(el('p', { className: 'picking-note', text: 'Nothing matches the filter.' }));
    }
  }

  function messagesHeader(label, column) {
    const active = messagesSort !== null && messagesSort.column === column;
    const header = el('th', {
      attributes: { 'aria-sort': active ? (messagesSort.direction === 'asc' ? 'ascending' : 'descending') : 'none' },
    });
    const button = el('button', { className: 'th-sort', attributes: { type: 'button' } }, [el('span', { text: label }), sortArrow(messagesSort, active)]);
    button.addEventListener('click', () => {
      if (!active) messagesSort = { column, direction: 'asc' };
      else if (messagesSort.direction === 'asc') messagesSort = { column, direction: 'desc' };
      else messagesSort = null;
      renderBody();
    });
    header.appendChild(button);
    return header;
  }

  /**
   * One finding as a row: the entity, the entries out of step as tags
   * with the tooltips the entity's own carry, and the message the
   * entity shows beneath its record. Selecting it opens the entity on
   * the tab the record stands on, and the messages stay over the pane.
   * @param {import('./records.js').Finding} finding
   */
  function messageRow(finding) {
    const entity = nodeOf(store.model(), finding.id);
    const { id, label, state } = finding.entry;
    const glyph = icon(state === 'added' ? 'i-information' : state === 'changed' ? 'i-warning-circle' : 'i-error');
    glyph.classList.add('status-icon');
    const tag = tooltipTag(`tag ${state}`, [glyph, el('span', { text: id })], { caption: id, main: label === id ? '' : label, note: staleText()[state] }, 0, `message-${finding.id}-${id}`, state === 'deleted' ? null : (event) => {
      event.stopPropagation();
      onSelect(id);
    });
    const choose = () => {
      const tab = tabNameOf(finding.type, finding.definition.key);
      if (tab) store.setTab(finding.type, tab);
      onSelect(finding.id);
    };
    const rowElement = el('tr', { attributes: { tabindex: '0', 'aria-label': `Select ${finding.id}${finding.label ? `, ${finding.label}` : ''}` } });
    rowElement.addEventListener('click', choose);
    rowElement.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      choose();
    });
    const review = tooltipOn(el('button', { className: 'icon-button neutral', attributes: { type: 'button' } }, [icon('i-checkmark')]), 'Mark reviewed', {
      align: 'end',
      label: `Mark ${id} reviewed`,
    });
    review.addEventListener('click', (event) => {
      event.stopPropagation();
      onReview(finding.id, finding.definition, id);
    });
    rowElement.append(
      el('td', {}, [el('span', { className: 'cell-entity' }, entity ? entityParts(/** @type {import('./model.js').Entity} */ (entity)) : [el('span', { className: 'mono designation', text: finding.id })])]),
      el('td', { className: 'tags' }, [el('span', { className: 'cell-tags' }, [tag])]),
      el('td', { text: finding.text }),
      el('td', { className: 'shrink' }, [review])
    );
    return rowElement;
  }

  /** The messages: every record in the model that no longer matches, one row each, whatever is selected. */
  function renderMessages(found) {
    messagesHost.textContent = '';
    if (found.length === 0) {
      messagesHost.appendChild(emptyState('Nothing to revisit', 'Every record still matches its relationships.'));
      return;
    }
    const rows = messageRows(found, messagesSort, tableFilter);
    if (rows.length === 0) {
      messagesHost.appendChild(el('p', { className: 'picking-note', text: 'Nothing matches the filter.' }));
      return;
    }
    const table = el('table', { className: 'table messages' }, [
      el('thead', {}, [el('tr', {}, [messagesHeader('Entity', 'entity'), el('th', { text: 'Concerns' }), Object.assign(messagesHeader('Message', 'message'), { className: 'fill' }), el('th', { className: 'shrink' })])]),
      el('tbody', {}, rows.map(messageRow)),
    ]);
    messagesHost.appendChild(table);
  }

  /** Refresh the body alone, so typing in the head's filter keeps its focus: the list, the messages, or the graph around its subject. */
  function renderBody() {
    if (store.relationshipView() === 'messages') {
      renderMessages(findings(store.model()));
      return;
    }
    const picker = store.picker();
    const subjectId = picker !== null ? picker.subject : store.selection();
    const subject = nodeOf(store.model(), subjectId);
    if (!subject || subject.kind !== 'entity') return;
    if (store.relationshipView() === 'list') renderList(subject, picker);
    else graph.render(tableFilter);
  }

  function render() {
    const picker = store.picker();
    const subjectId = picker !== null ? picker.subject : store.selection();
    const subject = nodeOf(store.model(), subjectId);
    if (store.hasProject() && store.relationshipView() === 'messages') {
      renderHead(picker !== null, !subject || subject.kind !== 'entity' || (picker === null && store.selected().length > 1));
      listHost.hidden = true;
      graph.element.hidden = true;
      messagesHost.hidden = false;
      renderMessages(findings(store.model()));
      return;
    }
    messagesHost.hidden = true;
    const several = picker === null && store.selected().length > 1;
    if (!subject || subject.kind !== 'entity' || several) {
      renderHead(false, true);
      listHost.hidden = false;
      graph.element.hidden = true;
      listHost.textContent = '';
      listHost.appendChild(
        store.hasProject()
          ? several
            ? emptyState('Several selected', 'Select one entity to see its relationships.')
            : emptyState('Nothing selected', 'Select an entity to see its relationships.')
          : emptyState('No project', '')
      );
      return;
    }

    renderHead(picker !== null);
    const view = store.relationshipView();
    listHost.hidden = view !== 'list';
    graph.element.hidden = view !== 'graph';
    if (view === 'list') renderList(subject, picker);
    else graph.render(tableFilter);
  }

  store.subscribe(render);
  render();

  return { render };
}
