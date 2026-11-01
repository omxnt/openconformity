/**
 * The Shortcuts dialog's rows against specs/shortcuts.md: every section
 * in the document's order, every row with its two keys and what it does,
 * so the dialog says what the document says. Run from this directory.
 */

import './shim.js';
import { SECTIONS } from '../app/modules/shortcuts.js';
import { deepEqual, ok, summary } from './harness.js';

// --- V-TST-216 The shortcuts dialog says what the document says (N-ACC-003) ------

{
  const lines = readFile('../specs/shortcuts.md').split('\n');
  const sections = [];
  let current = null;
  for (const line of lines) {
    const heading = line.match(/^## \d+\. (.+)$/);
    if (heading) {
      current = heading[1] === 'References' ? null : { name: heading[1], rows: [] };
      if (current) sections.push(current);
      continue;
    }
    if (current && line.startsWith('|') && !line.startsWith('|---') && !line.startsWith('| Mac')) {
      const [mac, pc, does] = line.trim().slice(1, -1).split('|').map((cell) => cell.trim());
      current.rows.push({ mac, pc, does });
    }
  }
  ok(sections.length === 11, 'the document has eleven places');
  deepEqual(SECTIONS, sections, 'the dialog holds the document\'s sections and rows, in its order');
}

summary('test-shortcuts');
