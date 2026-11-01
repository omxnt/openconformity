/**
 * An Excel workbook, written as the Office Open XML format (ECMA-376)
 * describes it: a zip of XML parts holding one sheet per table, each
 * with a row of band names and a row of group names merged over their
 * columns where the table has them, a row of column names, and the
 * rows beneath. Every cell is
 * a string written in place, so nothing in it is ever read as a formula.
 * The formatting is kept to layout: text wraps with cells at the top,
 * the group heads centred over their columns, the head rows stay in view
 * while the rows scroll, and each column is wide enough for its text
 * within bounds. The zip is stored without compression. A pure function of its
 * input, returning the file's bytes.
 */

import { zip } from './zip.js';

/**
 * @typedef {Object} Sheet
 * @property {string} name  the tab it came from
 * @property {string[]} [bands]  each column's band over its group, empty where it has none
 * @property {number[]} [widths]  each column's width in characters by its kind, 0 where it is measured from its content
 * @property {string[]} groups  each column's group, empty where it has none
 * @property {string[]} headers  each column's name
 * @property {Array<Array<{ text: string }>>} rows
 */

const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const RELATIONSHIPS = 'http://schemas.openxmlformats.org/package/2006/relationships';
const DOCUMENT = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const EXTENDED = 'http://schemas.openxmlformats.org/officeDocument/2006/extended-properties';
const CORE = 'http://schemas.openxmlformats.org/package/2006/metadata/core-properties';
const DUBLIN = 'http://purl.org/dc/elements/1.1/';
const PROLOGUE = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

/**
 * Text as XML character data: the five markup characters escaped, and
 * the characters XML 1.0 does not allow left out.
 * @param {string} text
 */
export function xmlText(text) {
  return String(text)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
    .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/**
 * A sheet's name as Excel takes one: the brackets around a reference
 * dropped, the other characters it refuses dashed, at most 31 characters,
 * and not the same as a name before it.
 * @param {string} name
 * @param {Set<string>} taken  names already given, compared without case
 */
export function sheetName(name, taken) {
  const base = (name.replace(/[[\]]/g, '').replace(/[\\/?*:]/g, '-').replace(/\s+/g, ' ').replace(/^'+|'+$/g, '').trim() || 'Sheet').slice(0, 31);
  let held = base;
  for (let n = 2; taken.has(held.toLowerCase()) || held.toLowerCase() === 'history'; n += 1) held = `${base.slice(0, 31 - ` ${n}`.length)} ${n}`;
  taken.add(held.toLowerCase());
  return held;
}

/**
 * A column's letters from its index, A for 0 and AA for 26.
 * @param {number} index
 */
export function columnLetters(index) {
  let letters = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) letters = String.fromCharCode(65 + ((n - 1) % 26)) + letters;
  return letters;
}

/** The styles by index: 0 the default, 1 a group head, 2 a column head, 3 a cell. */
const STYLE = { group: 1, header: 2, cell: 3 };

/** The stylesheet the styles above stand in, alignment and wrapping, the head styles bold on Carbon's gray 20, the head rows' layer accent in the views, a group centred both ways, every head and body cell ruled by a thin grid, a merged head block outlined since its covered cells carry its style. */
function stylesheet() {
  const xf = (horizontal, vertical, font = 0, fill = 0) =>
    `<xf numFmtId="0" fontId="${font}" fillId="${fill}" borderId="1" xfId="0" applyFont="1" applyFill="${fill ? 1 : 0}" applyBorder="1" applyAlignment="1"><alignment horizontal="${horizontal}" vertical="${vertical}" wrapText="1"/></xf>`;
  const xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>', xf('center', 'center', 1, 2), xf('left', 'top', 1, 2), xf('left', 'top')];
  return (
    PROLOGUE +
    `<styleSheet xmlns="${MAIN}">` +
    '<fonts count="2"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font></fonts>' +
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE0E0E0"/><bgColor indexed="64"/></patternFill></fill></fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' +
    '<border><left style="thin"><color auto="1"/></left><right style="thin"><color auto="1"/></right><top style="thin"><color auto="1"/></top><bottom style="thin"><color auto="1"/></bottom><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    `<cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs>` +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
    '</styleSheet>'
  );
}

/** The most characters Excel takes in one cell. */
export const CELL_LIMIT = 32767;

/** The mark a cut cell ends with. */
export const CUT_MARK = " [cut at Excel's limit]";

/**
 * A cell's text within Excel's limit: cut so that the cell with its mark
 * is exactly the limit, or as it is when it fits.
 * @param {string} text
 * @returns {string}
 */
export function cellText(text) {
  if (text.length <= CELL_LIMIT) return text;
  return text.slice(0, CELL_LIMIT - CUT_MARK.length) + CUT_MARK;
}

/**
 * The head of a table as a grid of cells: the levels given top to
 * bottom, the last the column names, each name a column has standing
 * at its level and reaching up over the levels the column lacks above
 * it, so a column without upper names names itself from the top row
 * down, and neighbours sharing a name under the same names above merged
 * across. Each cell is the column it starts at, its text, its
 * span across and down, and the level its text is from.
 * @param {string[][]} levels  one array per head row, each a text per column, empty where a column has none
 * @returns {Array<Array<{ column: number, text: string, colspan: number, rowspan: number, level: number }>>}
 */
export function headGrid(levels) {
  const height = levels.length;
  const width = levels[height - 1].length;
  /** @type {Array<Array<{ column: number, text: string, colspan: number, rowspan: number, level: number }>>} */
  const rows = Array.from({ length: height }, () => []);
  const placed = [];
  for (let column = 0; column < width; column += 1) {
    const cells = [];
    let top = 0;
    levels.forEach((level, index) => {
      const text = level[column];
      if (text === '' && index < height - 1) return;
      cells.push({ column, text, colspan: 1, rowspan: index - top + 1, level: index, row: top });
      top = index + 1;
    });
    placed.push(cells);
  }
  const above = (column, level) => levels.slice(0, level).map((held) => held[column]).join('\u0000');
  for (let column = 0; column < width; column += 1) {
    for (const held of placed[column]) {
      const last = rows[held.row].at(-1);
      const joins =
        last !== undefined &&
        last.column + last.colspan === column &&
        last.level === held.level &&
        held.level < height - 1 &&
        last.text === held.text &&
        last.rowspan === held.rowspan &&
        above(last.column, held.level) === above(column, held.level);
      if (joins) last.colspan += 1;
      else rows[held.row].push({ column: held.column, text: held.text, colspan: held.colspan, rowspan: held.rowspan, level: held.level });
    }
  }
  return rows;
}

/**
 * One sheet's XML: the head rows frozen above the body, each column at
 * its kind's width, or wide enough for its longest line within bounds
 * where it has none, the bands and groups merged across and a name
 * without them merged down.
 * @param {Sheet} sheet
 */
export function sheetXml(sheet) {
  const levels = [sheet.bands ?? [], sheet.groups].filter((level) => level.some(Boolean));
  levels.push(sheet.headers);
  const heads = levels.length;
  const cell = (row, column, text, style) =>
    text === ''
      ? `<c r="${columnLetters(column)}${row}" s="${style}"/>`
      : `<c r="${columnLetters(column)}${row}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${xmlText(cellText(text))}</t></is></c>`;
  const rows = [];
  const merges = [];
  const grid = headGrid(levels);
  /** each head cell's text and style, the covered ones empty under their cell's style */
  const head = Array.from({ length: heads }, () => sheet.headers.map(() => ({ text: '', style: STYLE.header })));
  grid.forEach((placed, r) => {
    for (const held of placed) {
      const style = held.level < heads - 1 ? STYLE.group : STYLE.header;
      for (let dr = 0; dr < held.rowspan; dr += 1) for (let dc = 0; dc < held.colspan; dc += 1) head[r + dr][held.column + dc] = { text: '', style };
      head[r][held.column] = { text: held.text, style };
      if (held.colspan > 1 || held.rowspan > 1) merges.push(`${columnLetters(held.column)}${r + 1}:${columnLetters(held.column + held.colspan - 1)}${r + held.rowspan}`);
    }
  });
  head.forEach((cells, r) => rows.push(`<row r="${r + 1}">${cells.map((held, i) => cell(r + 1, i, held.text, held.style)).join('')}</row>`));
  sheet.rows.forEach((row, r) => {
    rows.push(`<row r="${heads + 1 + r}">${row.map((held, i) => cell(heads + 1 + r, i, held.text, STYLE.cell)).join('')}</row>`);
  });
  const widths = sheet.headers.map((header, i) => {
    if (sheet.widths?.[i]) return sheet.widths[i];
    let widest = 12;
    for (const text of [header, ...sheet.rows.map((row) => row[i]?.text ?? '')]) {
      for (const line of text.split('\n')) widest = Math.max(widest, line.length + 2);
    }
    return Math.min(48, widest);
  });
  const cols = widths.map((width, i) => `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`).join('');
  return (
    PROLOGUE +
    `<worksheet xmlns="${MAIN}" xmlns:r="${DOCUMENT}">` +
    `<sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ySplit="${heads}" topLeftCell="A${heads + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` +
    '<sheetFormatPr defaultRowHeight="15"/>' +
    `<cols>${cols}</cols>` +
    `<sheetData>${rows.join('')}</sheetData>` +
    (merges.length > 0 ? `<mergeCells count="${merges.length}">${merges.map((ref) => `<mergeCell ref="${ref}"/>`).join('')}</mergeCells>` : '') +
    '</worksheet>'
  );
}

/**
 * The workbook's bytes: one sheet per table, in order.
 * @param {Sheet[]} sheets
 * @param {string} [application]  the software that wrote the workbook, with its version, kept in the document properties
 * @param {{ title: string, description: string }|null} [about]  the workbook's title and description, kept in the core properties
 * @returns {Uint8Array}
 */
export function workbook(sheets, application = '', about = null) {
  const taken = new Set();
  const names = sheets.map((sheet) => sheetName(sheet.name, taken));
  const parts = sheets.map((sheet, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, text: sheetXml(sheet) }));
  const overrides = sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('');
  return zip([
    {
      name: '[Content_Types].xml',
      text:
        PROLOGUE +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        (application ? '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' : '') +
        (about ? '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' : '') +
        overrides +
        '</Types>',
    },
    {
      name: '_rels/.rels',
      text:
        `${PROLOGUE}<Relationships xmlns="${RELATIONSHIPS}"><Relationship Id="rId1" Type="${DOCUMENT}/officeDocument" Target="xl/workbook.xml"/>` +
        (application ? `<Relationship Id="rId2" Type="${DOCUMENT}/extended-properties" Target="docProps/app.xml"/>` : '') +
        (about ? `<Relationship Id="rId3" Type="${RELATIONSHIPS}/metadata/core-properties" Target="docProps/core.xml"/>` : '') +
        '</Relationships>',
    },
    ...(application
      ? [{ name: 'docProps/app.xml', text: `${PROLOGUE}<Properties xmlns="${EXTENDED}"><Application>${xmlText(application)}</Application></Properties>` }]
      : []),
    ...(about
      ? [{ name: 'docProps/core.xml', text: `${PROLOGUE}<cp:coreProperties xmlns:cp="${CORE}" xmlns:dc="${DUBLIN}"><dc:title>${xmlText(about.title)}</dc:title><dc:description>${xmlText(about.description)}</dc:description></cp:coreProperties>` }]
      : []),
    {
      name: 'xl/workbook.xml',
      text: `${PROLOGUE}<workbook xmlns="${MAIN}" xmlns:r="${DOCUMENT}"><sheets>${names.map((name, i) => `<sheet name="${xmlText(name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      text:
        `${PROLOGUE}<Relationships xmlns="${RELATIONSHIPS}">` +
        sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${DOCUMENT}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') +
        `<Relationship Id="rId${sheets.length + 1}" Type="${DOCUMENT}/styles" Target="styles.xml"/>` +
        '</Relationships>',
    },
    { name: 'xl/styles.xml', text: stylesheet() },
    ...parts,
  ]);
}
