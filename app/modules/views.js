/**
 * The views pane, showing the open view over the whole workspace, and
 * the pure parts a view's description is read with. A view is a pure
 * description built from the model; this module renders any such
 * description as Carbon data tables under a head naming the view and
 * line tabs for the sections, sortable by column, an entity in a
 * cell a way to the editor, a block's headings above its tables and its
 * figures, and
 * saves it as the view offers: as an Excel workbook, a sheet per
 * section, or as Markdown. From the first section, which holds every
 * row, the save takes the whole view, and from any other only that
 * section. A choice and a set of choices are the cells the safety
 * function specification reads a field as.
 */

import { el, icon, download, scrollingTabs, tabKeys, tooltipTag } from './dom.js';
import { ENTITY_TYPES } from './metamodel.js';
import { TYPE_ICONS } from './icons.js';
import { entityLabel } from './queries.js';
import { VIEWS } from './view-registry.js';
import { sheetWidth } from './type-columns.js';
import { workbook, headGrid } from './xlsx.js';
import { markdown } from './markdown.js';
import { zip } from './zip.js';
import { dataUrl } from './drawing.js';
import { VERSION } from './version.js';
import { attributesFor } from './attributes.js';
import { tableRows } from './fields.js';

/** The software and its version, as a saved view names what wrote it. */
const WRITER = `openconformity ${VERSION}`;

/** A date as the saved line writes it. */
const longDate = (date) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);

/**
 * The project's latest revision as the saved line names it: its mark
 * and its date, whichever are filled, or '' where the project has no
 * revision.
 * @param {import('./model.js').Model} model
 * @returns {string}
 */
export function latestRevision(model) {
  const definition = attributesFor('PROJECT').find((held) => held.key === 'revisions');
  if (!definition) return '';
  const rows = tableRows(definition, model.attributes[definition.key]);
  if (rows.length === 0) return '';
  const [version, date] = rows[rows.length - 1];
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(date) ? longDate(new Date(`${date}T00:00:00`)) : date;
  if (version === '' && parsed === '') return '';
  if (version === '') return `revision of ${parsed}`;
  return parsed === '' ? `revision ${version}` : `revision ${version} of ${parsed}`;
}

/**
 * The line under a saved view's title: the project, its latest revision
 * where it has one, when it was saved, and what wrote it, so a reader
 * can match the document to the project it came from and fetch the
 * version behind it.
 * @param {string} name  the project's name, or '' for none
 * @param {Date} date
 * @param {string} [revision]  the latest revision as latestRevision names it
 * @returns {string}
 */
export function savedLine(name, date, revision = '') {
  return `${name.trim() || 'Untitled'}, ${revision === '' ? '' : `${revision}, `}saved ${longDate(date)} by ${WRITER}`;
}

/** A column as an object, a bare name being its text. */
export const asColumn = (column) => (typeof column === 'string' ? { text: column } : column);

/**
 * A column's name in the exports: its full name, then its sub-line.
 */
export function columnText(column) {
  const { text, sub, title } = asColumn(column);
  return [title ?? text, sub].filter(Boolean).join(' ');
}

/**
 * A cell as the exports write it: each entity and line on a line of its
 * own, a rating value followed by its text after a colon.
 * @param {*} held
 * @param {(id: string) => string} labelOf
 */
export function exportText(held, labelOf) {
  if (held === null || held === undefined) return '';
  if (typeof held !== 'object') return String(held);
  const labelled = (value, text) => (value && text ? `${value}: ${text}` : value || text || '');
  if ('entities' in held) return held.entities.map((id) => (labelOf(id) ? `${id} ${labelOf(id)}` : id)).join('\n');
  if ('identifiers' in held) return held.identifiers.join('\n');
  if ('identifier' in held) return held.identifier;
  if ('code' in held) return labelled(held.code, held.note);
  if ('outcome' in held) return labelled(held.outcome?.outcome ?? '', held.note);
  if ('lines' in held) return held.lines.join('\n').replace(/^\n+|\n+$/g, '');  // the lines as written, a blank line between paragraphs kept
  return cellText(held, labelOf);
}

/**
 * A cell as text, for sorting and the text exports.
 * @param {*} held
 * @param {(id: string) => string} labelOf  an entity's label by id
 */
export function cellText(held, labelOf) {
  if (held === null || held === undefined) return '';
  if (typeof held === 'string') return held;
  if ('entities' in held) return held.entities.map((id) => (labelOf(id) ? `${id} ${labelOf(id)}` : id)).join('; ');
  if ('identifiers' in held) return held.identifiers.join('; ');
  if ('identifier' in held) return held.identifier;
  if ('code' in held) return held.code;
  if ('outcome' in held) return held.outcome?.outcome ?? '';
  if ('choice' in held) return held.choice;
  if ('choices' in held) return held.choices.join('; ');
  if ('lines' in held) return held.lines.join('; ');
  return String(held);
}

/**
 * What a save from a section takes: the first section, which holds
 * every row, takes the whole view, and any other takes itself alone,
 * with the file named for what it holds. A view saved whole from any
 * section takes every section whichever is open.
 * @template {{ title: string, wholeSheets?: 'first', saves?: 'whole', sections: Array<{ name: string }> }} T
 * @param {T} built
 * @param {number} section  the open section's index
 * @param {string} [extension]
 * @returns {{ built: T, filename: string }}
 */
export function savedPart(built, section, extension = 'xlsx') {
  const whole = built.saves === 'whole' || section <= 0 || built.sections.length <= 1;
  const held = whole ? built : { ...built, wholeSheets: undefined, sections: [built.sections[section]] };
  const name = whole ? built.title : `${built.title} - ${built.sections[section].name.replace(/ \(\d+\)$/, '')}`;
  return { built: held, filename: `${name.replace(/[\\/:*?"<>|]/g, '-')}.${extension}` };
}

/** A part's name with its number before it, as its heading reads. */
export const numbered = (number, caption) => [number, caption].filter(Boolean).join(' ');


/**
 * A section as a Markdown document under the view's title: each part
 * with the heading of the block it opens and its numbered caption and
 * subcaption, a table's cells as the exports write them, prose as its
 * paragraphs, and each figure as an image linked to a diagram file
 * beside the document, which comes with the text.
 * @param {{ title: string }} built
 * @param {{ tables: Array<*> }} section
 * @param {(id: string) => string} labelOf
 * @param {string} [subtitle]  the line under the title
 * @returns {{ text: string, diagrams: Array<{ name: string, text: string }> }}
 */
export function sectionMarkdown(built, section, labelOf, subtitle = '') {
  const diagrams = [];
  const tables = section.tables.map((table) => {
    const part = {
      heading: table.heading ? [table.heading, labelOf(table.heading)].filter(Boolean).join(' ') : '',
      chapter: table.chapter ?? '',
      caption: table.caption ? numbered(table.number, table.caption) : '',
      subcaption: table.subcaption ? numbered(table.subnumber, table.subcaption) : '',
    };
    if ('prose' in table) return { ...part, prose: table.prose };
    if ('figure' in table) {
      if (table.figure === null) return { ...part, image: null };
      const name = `diagrams/${table.figure.id}.svg`;
      diagrams.push({ name, text: table.figure.drawing });
      return { ...part, image: { alt: `Diagram of ${[table.figure.id, labelOf(table.figure.id)].filter(Boolean).join(' ')}`, path: name } };
    }
    return { ...part, headers: table.columns.map(columnText), rows: table.rows.map((row) => row.cells.map((held) => exportText(held, labelOf))) };
  });
  return { text: markdown(built.title, tables, { subtitle }), diagrams };
}

/**
 * A view as the sheets of a workbook: each section's tables a sheet
 * named for the section, or its register where it carries one, each
 * cell as the exports write it. A view saved whole whose sheets come
 * from its first section alone gives that section's sheet only.
 * @param {{ wholeSheets?: 'first', sections: Array<{ name: string, tables: Array<{ fit?: boolean, columns: Array<*>, rows: Array<{ cells: Array<*> }> }>, register?: { fit?: boolean, columns: Array<*>, rows: Array<{ cells: Array<*> }> } }> }} built
 * @param {(id: string) => string} labelOf
 * @returns {Array<import('./xlsx.js').Sheet>}
 */
export function viewSheets(built, labelOf) {
  const sections = built.wholeSheets === 'first' ? built.sections.slice(0, 1) : built.sections;
  return sections.flatMap((section) =>
    (section.register ? [section.register] : section.tables).map((table) => {
      const columns = table.columns.map(asColumn);
      return {
        name: section.name,
        bands: columns.map((column) => column.band ?? ''),
        groups: columns.map((column) => column.group ?? ''),
        headers: columns.map(columnText),
        widths: columns.map((column, i) => (column.width ? (table.fit ? Math.max(sheetWidth(column.width), columnText(column).length + 4) : sheetWidth(column.width)) : 0)),
        rows: table.rows.map((row) => row.cells.map((held) => ({ text: exportText(held, labelOf) }))),
      };
    })
  );
}

/**
 * Rows in a sort's order: by the column's text, a number where the text
 * starts with one, empty cells last, and the given order otherwise.
 * @param {Array<{ id: string|null, cells: Array<*> }>} rows
 * @param {{ column: number, direction: 'asc'|'desc' }|null} sort
 * @param {(id: string) => string} labelOf
 */
export function sortRows(rows, sort, labelOf) {
  if (!sort) return rows;
  const key = (row) => {
    const text = cellText(row.cells[sort.column], labelOf);
    const number = parseFloat(text);
    return Number.isNaN(number) ? text.toLowerCase() : number;
  };
  const compare = (a, b) => {
    const x = key(a);
    const y = key(b);
    if ((x === '') !== (y === '')) return x === '' ? 1 : -1;
    const result = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
    return sort.direction === 'asc' ? result : -result;
  };
  return [...rows].sort(compare);
}

/**
 * Where each column stands in its group, for ruling the group's edges:
 * 'first', 'last', 'first last' or ''.
 * @param {Array<*>} columns
 */
export function groupEdges(columns) {
  const cells = columns.map(asColumn);
  return cells.map((column, i) => {
    if (!column.group) return '';
    const first = i === 0 || cells[i - 1].group !== column.group;
    const last = i === cells.length - 1 || cells[i + 1].group !== column.group;
    return [first ? 'first' : '', last ? 'last' : ''].filter(Boolean).join(' ');
  });
}

/**
 * @param {Object} context
 * @param {ReturnType<import('./store.js').createStore>} context.store
 * @param {ReturnType<import('./overlay.js').createOverlay>} context.overlay
 * @param {HTMLElement} context.workspace
 * @param {HTMLElement} context.pane
 * @param {HTMLElement} context.head
 * @param {HTMLElement} context.body
 * @param {(id: string) => void} context.onSelect  an entity chosen in a view
 * @param {() => void} context.onClose
 */
export function createViewsPane({ store, overlay, workspace, pane, head, body, onSelect, onClose }) {
  /** @type {Map<string, { column: number, direction: 'asc'|'desc' }>} sort per table, keyed by view, section and table */
  const sorts = new Map();
  /** Whether the chosen section tab takes the focus after the redraw, as it does when the keys chose it. */
  let focusSection = false;
  /** The table and column a sort was pressed on, so the redraw gives the focus back to that head. */
  let focusHead = null;
  /** The view and section drawn last, so a redraw of the same section keeps where the table was scrolled to. */
  let drawn = { id: '', section: -1 };
  /** The row last scrolled to on a return, so a re-render leaves the scroll alone. */
  let revealed = null;

  const labelOf = (id) => {
    const node = store.model().nodes.get(id);
    return node ? entityLabel(/** @type {import('./model.js').Entity} */ (node)) : '';
  };

  /** Each tooltip in the pane gets an id of its own, counted up as the rows are drawn. */
  let tips = 0;
  /**
   * An entity by its glyph and identifier, the identifier an operational
   * tag that opens the entity in the editor, its tooltip the one every
   * tag has: the type's name as the caption and the entity's label as
   * the main line.
   */
  function entityRow(id) {
    const node = /** @type {import('./model.js').Entity|undefined} */ (store.model().nodes.get(id));
    if (!node) return el('span', { className: 'entity gone' }, [el('span', { className: 'mono', text: id })]);
    const type = ENTITY_TYPES[node.type];
    tips += 1;
    const link = tooltipTag('entity-id', [el('span', { className: 'mono', text: id })], { caption: type.name, main: entityLabel(node) }, tips, 'view', () => onSelect(id));
    return el('span', { className: 'entity' }, [icon(TYPE_ICONS[node.type], type.pillar), link]);
  }

  const empty = () => el('span', { className: 'empty', text: '–' });
  /** A rating's value as its tag, with the text given for it running on after it, such as a parameter's rationale. */
  const rated = (tagElement, text) => (text ? [el('p', { className: 'cell-note' }, [tagElement, el('span', { text })])] : [tagElement]);
  const tag = (text) => el('span', { className: 'tag', text });

  /**
   * The rating's outcome as the editor shows it, a tag with the tone's
   * dot, its band word left to the dot and the tooltip to keep the column
   * narrow: "RI 6 (highest)" reads RI 6 with a red dot, the tooltip naming
   * the attribute and the whole, as every tag's does.
   */
  function outcomeTag(view) {
    tips += 1;
    return tooltipTag('tag outcome', [el('span', { text: view.outcome.replace(/\s*\([^)]*\)$/, '') })], { caption: view.name, main: view.outcome }, tips, 'view');
  }

  /** A parameter's code as a tag, its tooltip the parameter's name over the value with the rationale beneath, as the editor's rating cell shows it. */
  function parameterTag(held) {
    tips += 1;
    return tooltipTag('tag', [el('span', { text: held.code })], { caption: held.name, main: held.value, note: held.rationale ?? '' }, tips, 'view');
  }

  /** A column's width class: its kind's, or the ems class where the view sets the ems itself. */
  const widthClass = (column) => (typeof column.width === 'number' ? 'w-ems' : column.width ? `w-${column.width}` : '');
  /** A cell sized by the ems its view sets on the column, carried as the cell's own width property, set through the style object since the page's policy allows no style attribute. */
  const sized = (element, column) => {
    if (typeof column.width === 'number') element.style.setProperty('--w', `${column.width}em`);
    return element;
  };

  function cell(held, column) {
    const narrow = [column.narrow ? 'narrow' : '', widthClass(column)].filter(Boolean).join(' ');
    return sized(cellOf(held, column, narrow), column);
  }

  function cellOf(held, column, narrow) {
    if (held !== null && typeof held === 'object') {
      if ('entities' in held) return el('td', { className: narrow }, held.entities.length === 0 ? [empty()] : held.entities.map(entityRow));
      if ('identifiers' in held) return el('td', { className: narrow }, held.identifiers.length === 0 ? [empty()] : held.identifiers.map(entityRow));
      if ('identifier' in held) return el('td', { className: narrow }, [entityRow(held.identifier)]);
      if ('code' in held) return el('td', { className: narrow }, held.code ? rated(parameterTag(held), held.note) : [empty()]);
      if ('outcome' in held) return el('td', { className: narrow }, held.outcome?.outcome ? rated(outcomeTag(held.outcome), held.note) : [empty()]);
      if ('choice' in held) return el('td', { className: narrow }, [held.choice ? tag(held.choice) : empty()]);
      if ('choices' in held) return el('td', { className: narrow }, held.choices.length === 0 ? [empty()] : [el('span', { className: 'tags' }, held.choices.map(tag))]);
      if ('lines' in held) {
        const filled = held.lines.some((line) => line.trim() !== '');
        // An empty cell shows the dash; a blank line between paragraphs keeps a line's space.
        return el('td', { className: [narrow, column.width ? '' : held.lines.some((line) => line.length > 40) ? 'wide' : ''].filter(Boolean).join(' ') }, filled ? held.lines.map((line) => el('p', { text: line || '\u00a0' })) : [empty()]);
      }
    }
    const text = held === null || held === undefined ? '' : String(held);
    if (text === '') return el('td', { className: narrow }, [empty()]);
    return el('td', { className: [narrow, column.width ? '' : text.length > 40 ? 'wide' : ''].filter(Boolean).join(' ') }, [el('p', { text })]);
  }

  function headRows(columns, key, sortable) {
    const cells = columns.map(asColumn);
    const edges = groupEdges(columns);
    const sort = sorts.get(key) ?? null;
    const th = (column, i, extra = {}) => {
      const classes = [column.narrow ? 'narrow' : '', widthClass(column), ...edges[i].split(' ').filter(Boolean).map((edge) => `group-${edge}`), sortable ? 'sortable' : ''].filter(Boolean).join(' ');
      const held = sized(
        el('th', { className: classes, attributes: { 'data-column': String(i), ...extra } }, [el('span', { text: column.text }), ...(column.sub ? [el('small', { text: column.sub })] : [])]),
        column
      );
      if (!sortable) return held;
      held.setAttribute('role', 'button');
      held.setAttribute('tabindex', '0');
      if (sort?.column === i) {
        held.setAttribute('aria-sort', sort.direction === 'asc' ? 'ascending' : 'descending');
        const arrow = icon(sort.direction === 'asc' ? 'i-move-up' : 'i-move-down');
        arrow.setAttribute('class', 'icon sort');
        held.insertBefore(arrow, held.querySelector('small'));
      }
      const toggle = () => {
        focusHead = { key, column: i };
        const next = sort?.column !== i ? 'asc' : sort.direction === 'asc' ? 'desc' : null;
        if (next) sorts.set(key, { column: i, direction: next });
        else sorts.delete(key);
        render();
      };
      held.addEventListener('click', toggle);
      held.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        toggle();
      });
      return held;
    };
    const levels = [cells.map((column) => column.band ?? ''), cells.map((column) => column.group ?? '')].filter((level) => level.some(Boolean));
    levels.push(cells.map((column) => column.text));
    const grid = headGrid(levels);
    return grid.map((placed) =>
      el(
        'tr',
        {},
        placed.map((held) => {
          const span = { ...(held.colspan > 1 ? { colspan: String(held.colspan) } : {}), ...(held.rowspan > 1 ? { rowspan: String(held.rowspan) } : {}) };
          if (held.level === levels.length - 1) return th(cells[held.column], held.column, span);
          return el('th', { className: 'group group-first group-last', text: held.text, attributes: span });
        })
      )
    );
  }

  function table(spec, key) {
    const cells = spec.columns.map(asColumn);
    const edges = groupEdges(spec.columns);
    const sortable = spec.sortable !== false;
    const back = store.viewReturn();
    const rows = sortRows(spec.rows, sorts.get(key) ?? null, labelOf).map((row) => {
      const tr = el(
        'tr',
        {},
        row.cells.map((held, i) => {
          const td = cell(held, cells[i]);
          for (const edge of edges[i].split(' ').filter(Boolean)) td.classList.add(`group-${edge}`);
          return td;
        })
      );
      const id = row.id ?? null;
      if (id !== null) tr.dataset.id = id;
      if (back !== null && back.rowId === id) tr.classList.add('row-return');
      return tr;
    });
    return el('table', { className: ['data', spec.spec ? 'spec' : '', spec.fit ? 'fit' : ''].filter(Boolean).join(' '), attributes: { 'data-key': key } }, [el('thead', {}, headRows(spec.columns, key, sortable)), el('tbody', {}, rows)]);
  }

  /**
   * The head as every pane's: the open view's name, then Close and
   * Export at the right, Export as Markdown before them where a view
   * offers it. The view is switched from the View menu alone.
   */
  function renderHead(open, built) {
    head.textContent = '';
    const view = VIEWS.find((held) => held.id === open.id) ?? VIEWS[0];
    head.appendChild(el('span', { className: 'head-title', text: view.name }));
    head.appendChild(el('span', { className: 'toolbar-spacer' }));
    const exports = built.exports ?? ['excel'];
    const actions = [];
    if (exports.includes('markdown')) actions.push(actionButton('Export as Markdown', 'ghost-button', saveMarkdown));
    actions.push(actionButton('Close', 'form-button button-secondary', onClose));
    if (exports.includes('excel')) actions.push(actionButton('Export', 'form-button button-primary', saveExcel));
    head.appendChild(el('div', { className: 'pane-head-actions' }, actions));
  }

  /** An action in the view's head. */
  function actionButton(text, className, act) {
    const button = el('button', { className, text, attributes: { type: 'button' } });
    button.addEventListener('click', act);
    return button;
  }

  /** The whole view saved as an Excel workbook, each section's tables a sheet named for the section. */
  function saveExcel() {
    const open = store.view();
    if (open === null) return;
    const view = VIEWS.find((held) => held.id === open.id) ?? VIEWS[0];
    const built = view.build(store.model());
    const part = savedPart(built, Math.min(open.section, built.sections.length - 1));
    const model = store.model();
    const about = { title: `${model.name.trim() || 'Untitled'}, ${part.built.title.toLowerCase()}`, description: savedLine(model.name, new Date(), latestRevision(model)) };
    const book = workbook(viewSheets(part.built, labelOf), WRITER, about);
    const files = part.built.files ?? [];
    if (files.length === 0) {
      download(part.filename, book, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      return;
    }
    download(part.filename.replace(/\.xlsx$/, '.zip'), zip([{ name: part.filename, data: book }, ...files]), 'application/zip');
  }

  /** The open section saved as Markdown, the first section holding every block, and as a zip with its diagrams beside it where it has any. */
  function saveMarkdown() {
    const open = store.view();
    if (open === null) return;
    const view = VIEWS.find((held) => held.id === open.id) ?? VIEWS[0];
    const built = view.build(store.model());
    const index = Math.min(open.section, built.sections.length - 1);
    const part = savedPart(built, index, 'md');
    const { text, diagrams } = sectionMarkdown(built, built.sections[index], labelOf, savedLine(store.model().name, new Date(), latestRevision(store.model())));
    if (diagrams.length === 0) {
      download(part.filename, text, 'text/markdown;charset=utf-8');
      return;
    }
    download(part.filename.replace(/\.md$/, '.zip'), zip([{ name: part.filename, text }, ...diagrams]), 'application/zip');
  }

  function render() {
    const open = store.view();
    const viewing = open !== null && store.hasProject();
    workspace.classList.toggle('viewing', viewing);
    pane.hidden = !viewing;
    if (!viewing) {
      revealed = null;
      return;
    }
    const view = VIEWS.find((held) => held.id === open.id) ?? VIEWS[0];
    const built = view.build(store.model());
    const section = Math.min(open.section, built.sections.length - 1);
    renderHead(open, built);
    const keptScroll = /** @type {any} */ (body.querySelector('.tabs'))?.heading?.() ?? 0;
    const previous = body.querySelector('.view-scroll');
    const keptPlace = previous && drawn.id === built.id && drawn.section === section ? { left: previous.scrollLeft, top: previous.scrollTop } : null;
    body.textContent = '';
    if (built.sections.length > 1) {
      const tabs = el('div', { className: 'tabs', attributes: { role: 'tablist', 'aria-label': 'Sections' } });
      built.sections.forEach((held, i) => {
        const tab = el('button', {
          className: 'tab',
          text: held.name,
          attributes: { type: 'button', role: 'tab', id: `view-tab-${i}`, 'aria-controls': `view-section-${i}`, 'aria-selected': String(i === section), tabindex: i === section ? '0' : '-1' },
        });
        tab.addEventListener('click', () => {
          focusSection = true;
          store.setViewSection(i);
          if (i === section) tab.focus();
        });
        tabs.appendChild(tab);
      });
      // The arrows, Home and End walk the sections as in the editor's tab bar, the focus following the chosen tab across the redraw.
      tabKeys(tabs, (i) => {
        focusSection = true;
        store.setViewSection(i);
      });
      body.appendChild(scrollingTabs(tabs));
      tabs.scrollLeft = keptScroll;
      const chosen = /** @type {HTMLElement|null} */ (tabs.querySelector('[aria-selected="true"]'));
      if (chosen) /** @type {any} */ (tabs).reveal(chosen);
      if (chosen && focusSection) chosen.focus();
      focusSection = false;
    }
    const scroll = el('div', { className: 'view-scroll' });
    built.sections.forEach((held, i) => {
      const block = el('div', { className: 'section', attributes: built.sections.length > 1 ? { role: 'tabpanel', id: `view-section-${i}`, 'aria-labelledby': `view-tab-${i}` } : {} });
      block.hidden = i !== section;
      held.tables.forEach((spec, j) => {
        if (spec.heading) block.appendChild(el('h2', { className: 'view-block-head', attributes: { 'data-id': spec.heading } }, [...(spec.chapter ? [el('span', { className: 'view-block-number', text: spec.chapter })] : []), entityRow(spec.heading)]));
        if (spec.caption) block.appendChild(el('h3', { className: 'view-caption', text: numbered(spec.number, spec.caption) }));
        if (spec.subcaption) block.appendChild(el('h4', { className: 'view-subcaption', text: numbered(spec.subnumber, spec.subcaption) }));
        if ('prose' in spec) {
          block.appendChild(spec.prose ? el('p', { className: 'view-block-text', text: spec.prose }) : el('p', { className: 'view-figure-empty' }, [empty()]));
          return;
        }
        if ('figure' in spec) {
          block.appendChild(
            spec.figure === null
              ? el('p', { className: 'view-figure-empty' }, [empty()])
              : el('div', { className: 'view-figure' }, [el('img', { attributes: { src: dataUrl(spec.figure.drawing), alt: `Diagram of ${[spec.figure.id, labelOf(spec.figure.id)].filter(Boolean).join(' ')}` } })])
          );
          return;
        }
        block.appendChild(table(spec, `${built.id}/${i}/${j}`));
      });
      scroll.appendChild(block);
    });
    body.appendChild(scroll);
    drawn = { id: built.id, section };
    // A redraw of the same section, after a sort, keeps the table where it was scrolled to and the focus on the head that was pressed.
    if (keptPlace) {
      scroll.scrollLeft = keptPlace.left;
      scroll.scrollTop = keptPlace.top;
    }
    if (focusHead) {
      /** @type {HTMLElement|null} */ (scroll.querySelector(`table[data-key="${focusHead.key}"] th[data-column="${focusHead.column}"]`))?.focus({ preventScroll: true });
      focusHead = null;
    }

    const back = store.viewReturn();
    if (back !== null && back.id === built.id && revealed !== back.rowId) {
      const row = scroll.querySelector(`.section:not([hidden]) [data-id="${back.rowId}"]`);
      if (row) {
        row.scrollIntoView({ block: 'center' });
        revealed = back.rowId;
      }
    }
  }

  // Heard before the overlay hears it, so an Escape that closes a menu
  // or a dialog is not also the one that closes the view.
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape' || store.view() === null || overlay.isOpen()) return;
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return;
      event.preventDefault();
      onClose();
    },
    true
  );

  store.subscribe(render);
  render();
  return { render };
}
