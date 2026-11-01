/**
 * Exercises the Excel workbook: the text as XML takes it, the sheet
 * names Excel accepts, the column letters, UTF-8, the zip's checksum and
 * its layout read back entry by entry, and the parts of a workbook with
 * their merges, their few styles and frozen heads. Run from this directory.
 */

import { xmlText, sheetName, columnLetters, sheetXml, workbook, cellText, CELL_LIMIT, CUT_MARK } from '../app/modules/xlsx.js';
import { utf8, crc32, zip } from '../app/modules/zip.js';
import { ok, equal, deepEqual, summary } from './harness.js';

/** Text from UTF-8 bytes, for reading a part back. */
function text(bytes) {
  return decodeURIComponent([...bytes].map((byte) => `%${byte.toString(16).padStart(2, '0')}`).join(''));
}

/** A stored zip read back: each entry's name, its data and whether its checksum holds, with the directory's count. */
function unzip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const end = bytes.length - 22;
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const entries = [];
  for (let i = 0; i < count; i += 1) {
    const nameLength = view.getUint16(at + 28, true);
    const local = view.getUint32(at + 42, true);
    const size = view.getUint32(local + 18, true);
    const localName = view.getUint16(local + 26, true);
    const data = bytes.subarray(local + 30 + localName, local + 30 + localName + size);
    entries.push({ name: text(bytes.subarray(at + 46, at + 46 + nameLength)), data, crcHolds: crc32(data) === view.getUint32(local + 14, true), method: view.getUint16(local + 8, true) });
    at += 46 + nameLength;
  }
  return { signature: view.getUint32(0, true), end: view.getUint32(end, true), entries };
}

// --- V-TST-164 The text as XML takes it (F-VIE-001, N-SEC-011) ---------------

{
  equal(xmlText(`<a href="x">Tom & 'Jerry'</a>`), '&lt;a href=&quot;x&quot;&gt;Tom &amp; &apos;Jerry&apos;&lt;/a&gt;', 'the five markup characters are escaped');
  equal(xmlText('bell\u0007 tab\t line\n null\u0000'), 'bell tab\t line\n null', 'characters XML does not allow are left out, tabs and line breaks kept');
  equal(xmlText('lone \uD800 half'), 'lone  half', 'and so is half a surrogate pair');
  equal(xmlText('å ä ö 😀'), 'å ä ö 😀', 'while every real character stays');
  equal(xmlText('=HYPERLINK("x")'), '=HYPERLINK(&quot;x&quot;)', 'a leading equals sign is text like any other');
}

// --- V-TST-165 The names Excel accepts (F-VIE-001) ---------------------------

{
  const taken = new Set();
  equal(sheetName('All scenarios (4)', taken), 'All scenarios (4)', 'a tab name stands as it is');
  equal(sheetName('Pumps/valves: [A]?*', taken), 'Pumps-valves- A--', 'the brackets go, the other characters Excel refuses become dashes');
  equal(sheetName('A name far longer than thirty-one characters', taken).length, 31, 'a name is cut to 31 characters');
  equal(sheetName('all scenarios (4)', taken), 'all scenarios (4) 2', 'a name already given, in any case, takes a number');
  equal(sheetName('', taken), 'Sheet', 'an empty name takes a plain one');
  deepEqual([0, 25, 26, 51, 701, 702].map(columnLetters), ['A', 'Z', 'AA', 'AZ', 'ZZ', 'AAA'], 'columns are lettered as Excel letters them');
}

// --- V-TST-166 The bytes (F-VIE-001) -----------------------------------------

{
  deepEqual([...utf8('aå€😀')], [0x61, 0xc3, 0xa5, 0xe2, 0x82, 0xac, 0xf0, 0x9f, 0x98, 0x80], 'text is UTF-8 in one to four bytes a character');
  equal(crc32(utf8('123456789')), 0xcbf43926, 'the checksum is CRC-32 as a zip computes it');
  const packed = zip([{ name: 'a.txt', text: 'hello' }, { name: 'dir/b.xml', text: '<b>å</b>' }]);
  const read = unzip(packed);
  deepEqual([read.signature, read.end], [0x04034b50, 0x06054b50], 'the zip opens with a local header and ends with its end record');
  deepEqual(read.entries.map((entry) => [entry.name, text(entry.data), entry.crcHolds, entry.method]), [['a.txt', 'hello', true, 0], ['dir/b.xml', '<b>å</b>', true, 0]], 'each entry is found through the directory, stored, its checksum holding');
}

// --- V-TST-167 A sheet (F-VIE-001, N-SEC-011) --------------------------------

{
  const xml = sheetXml({
    name: 'All',
    groups: ['Scenario', 'Scenario', '', 'Risk'],
    headers: ['Title', 'Event', 'Notes', 'Rating'],
    rows: [[{ text: 'SCN-001 S-1' }, { text: 'Line one\nLine two' }, { text: '' }, { text: 'High: Too high.' }]],
  });
  ok(xml.includes('<mergeCell ref="A1:B1"/>') && xml.includes('<mergeCell ref="C1:C2"/>') && !xml.includes('ref="D1:D1"'), 'a group is merged over its columns, a column without one down both head rows, and a group of one not merged');
  ok(xml.includes('<c r="A1" s="1" t="inlineStr"><is><t xml:space="preserve">Scenario</t></is></c><c r="B1" s="1"/>'), 'the group name stands where its group starts, the rest of the group a styled blank');
  ok(xml.includes('<c r="C1" s="2" t="inlineStr"><is><t xml:space="preserve">Notes</t></is></c>') && xml.includes('<c r="C2" s="2"/>'), 'a column without a group names itself in the first row');
  ok(xml.includes('<c r="B3" s="3" t="inlineStr"><is><t xml:space="preserve">Line one\nLine two</t></is></c>'), 'a cell keeps its line breaks, written as text');
  ok(xml.includes('<c r="D3" s="3" t="inlineStr"><is><t xml:space="preserve">High: Too high.</t></is></c>'), 'a rating is a cell like any other');
  ok(xml.includes('<pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/>'), 'both head rows stay in view');
  ok(!/<f>|t="str"|t="n"/.test(xml), 'no cell is a formula or a number');
  const banded = sheetXml({ name: 'Banded', bands: ['', 'Situation', 'Situation', 'Situation', ''], groups: ['Scenario', 'Hazards', 'Hazards', 'Actors', ''], headers: ['Title', 'Identifier', 'Title', 'Identifier', 'Notes'], rows: [] });
  ok(banded.includes('<mergeCell ref="A1:A2"/>') && banded.includes('<mergeCell ref="B1:D1"/>') && banded.includes('<mergeCell ref="B2:C2"/>') && banded.includes('<mergeCell ref="E1:E3"/>') && banded.includes('<pane ySplit="3" topLeftCell="A4"'), 'a band gives three head rows: a group without a band reaches down to the groups, a band merges over its groups, a group over its columns, and a column alone down all three');
  ok(banded.includes('<c r="A1" s="1" t="inlineStr"><is><t xml:space="preserve">Scenario</t></is></c>') && banded.includes('<c r="B2" s="1" t="inlineStr"><is><t xml:space="preserve">Hazards</t></is></c>') && banded.includes('<c r="A3" s="2" t="inlineStr"><is><t xml:space="preserve">Title</t></is></c>'), 'each name stands where its cell starts');
  const under = sheetXml({ name: 'Under', bands: ['Estimation', 'Estimation', 'Estimation'], groups: ['Severity', 'Severity', ''], headers: ['Value', 'Rationale', 'Rating'], rows: [] });
  ok(under.includes('<mergeCell ref="A1:C1"/>') && under.includes('<mergeCell ref="A2:B2"/>') && under.includes('<mergeCell ref="C2:C3"/>'), 'a band merges over a group and a column without one, which names itself from under the band down');
  const owned = sheetXml({ name: 'Owned', groups: ['Scenario', 'Scenario', 'Notes'], headers: ['Identifier', 'Title', 'Notes'], rows: [] });
  ok(!owned.includes('ref="C1:C2"') && owned.includes('<c r="C1" s="1" t="inlineStr"><is><t xml:space="preserve">Notes</t></is></c>') && owned.includes('<c r="C2" s="2" t="inlineStr"><is><t xml:space="preserve">Notes</t></is></c>'), 'a column grouped under its own name names its group above and itself below, nothing merged down, so the last head row names every column');
  const plain = sheetXml({ name: 'Plain', groups: ['', ''], headers: ['A', 'B'], rows: [] });
  ok(!plain.includes('mergeCells') && plain.includes('<pane ySplit="1" topLeftCell="A2"'), 'a table without groups has one head row and nothing merged');
  const kinded = sheetXml({ name: 'Kinded', groups: ['', ''], headers: ['Requirement designation', 'Notes'], widths: [20, 0], rows: [[{ text: 'R-1' }, { text: 'Short' }]] });
  ok(kinded.includes('<col min="1" max="1" width="20" customWidth="1"/>') && kinded.includes('<col min="2" max="2" width="12" customWidth="1"/>'), "a column of a kind keeps its kind's width however long its name, the name wrapping in its head cell, and a column without one is measured from its content");
}

// --- V-TST-168 The workbook (F-VIE-001) --------------------------------------

{
  const bytes = workbook([
    { name: 'All scenarios (4)', groups: ['G'], headers: ['H'], rows: [[{ text: 'x' }]] },
    { name: 'L-1 Installation (0)', groups: [''], headers: ['H'], rows: [] },
  ], 'openconformity 1.0.0-test');
  const parts = unzip(bytes).entries;
  deepEqual(parts.map((entry) => entry.name), ['[Content_Types].xml', '_rels/.rels', 'docProps/app.xml', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml', 'xl/worksheets/sheet1.xml', 'xl/worksheets/sheet2.xml'], 'the parts of a workbook, the content types first');
  ok(parts.every((entry) => entry.crcHolds), 'every checksum holds');
  const part = (name) => text(parts.find((entry) => entry.name === name).data);
  ok(part('xl/workbook.xml').includes('<sheet name="All scenarios (4)" sheetId="1" r:id="rId1"/><sheet name="L-1 Installation (0)" sheetId="2" r:id="rId2"/>'), 'the sheets are named as the tabs, in order');
  ok(part('[Content_Types].xml').includes('PartName="/xl/worksheets/sheet2.xml"') && part('xl/_rels/workbook.xml.rels').includes('Target="styles.xml"'), 'each part is declared and related');
  ok(parts.every((entry) => text(entry.data).startsWith('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>')), 'and every part is XML in UTF-8');
  ok(part('docProps/app.xml').includes('<Application>openconformity 1.0.0-test</Application>'), 'the document properties name the software and its version');
  ok(part('[Content_Types].xml').includes('PartName="/docProps/app.xml"') && part('_rels/.rels').includes('Target="docProps/app.xml"'), 'declared and related from the package root');
  ok(!unzip(workbook([{ name: 'A', groups: [''], headers: ['H'], rows: [] }])).entries.some((entry) => entry.name === 'docProps/app.xml'), 'a workbook without an application carries no properties part');
  ok(!parts.some((entry) => entry.name === 'docProps/core.xml'), 'nor core properties without a title and description');
  const described = unzip(workbook([{ name: 'A', groups: [''], headers: ['H'], rows: [] }], 'openconformity 1.0.0-test', { title: 'Mixer line, risk assessment report', description: 'Mixer line, revision 2 of 1 May 2026, saved 2 May 2026 by openconformity 1.0.0-test & co' })).entries;
  const core = text(described.find((entry) => entry.name === 'docProps/core.xml').data);
  ok(core.includes('<dc:title>Mixer line, risk assessment report</dc:title>') && core.includes('<dc:description>Mixer line, revision 2 of 1 May 2026, saved 2 May 2026 by openconformity 1.0.0-test &amp; co</dc:description>'), 'the core properties carry the title and the description, escaped');
  ok(text(described.find((entry) => entry.name === '[Content_Types].xml').data).includes('PartName="/docProps/core.xml"') && text(described.find((entry) => entry.name === '_rels/.rels').data).includes('Target="docProps/core.xml"'), 'declared and related from the package root');
  ok(parts.filter((entry) => entry.name.startsWith('xl/worksheets/')).every((entry) => text(entry.data).includes('<sheetView showGridLines="0"')), "every sheet opens with Excel's own gridlines off, so only the table's grid shows");
  const styles = part('xl/styles.xml');
  ok(styles.includes('<cellXfs count="4">') && styles.includes('<fgColor rgb="FFE0E0E0"/>') && (styles.match(/fillId="2"/g) ?? []).length === 2 && styles.includes('<font><b/>') && styles.includes('<borders count="2">') && (styles.match(/borderId="1"/g) ?? []).length === 3, 'the formatting is wrapping and alignment, the head styles bold on gray 20 and the body unfilled, and a thin grid on every head and body cell');
}

// --- V-TST-183 A cell is cut at Excel's limit (F-VIE-001) ---------------------

{
  const long = 'x'.repeat(40000);
  const cut = cellText(long);
  equal(cut.length, CELL_LIMIT, 'a cell past the limit is cut to exactly the limit');
  ok(cut.endsWith(CUT_MARK), 'and ends with the mark that says so');
  equal(cellText('x'.repeat(CELL_LIMIT)), 'x'.repeat(CELL_LIMIT), 'a cell at the limit is untouched');
  const xml = sheetXml({ name: 'Long', groups: [''], headers: ['Text'], rows: [[{ text: long }]] });
  ok(xml.includes(`${xmlText(CUT_MARK)}</t>`) && !xml.includes('x'.repeat(CELL_LIMIT)), 'and the sheet writes the cut cell, the mark escaped as text');
}

// --- V-TST-173 Sheet names and column widths hold on hostile values (N-SEC-011) ---

{
  equal(sheetName('a\nb', new Set()), 'a b', 'a line break in a sheet name becomes a space');
  equal(sheetName('History', new Set()), 'History 2', 'the name Excel reserves is never issued');
  equal(sheetName('history', new Set()), 'history 2', 'in any case');
  const tall = Array(200000).fill('a').join('\n');
  const xml = sheetXml({ name: 'S', headers: ['c'], groups: [''], rows: [[{ text: tall }]] });
  ok(xml.includes('width="12"'), 'a cell of two hundred thousand lines is measured without a spread, so the save does not throw');
}

summary('test-xlsx');
