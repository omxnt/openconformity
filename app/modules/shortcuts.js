/**
 * The Shortcuts dialog: the keys and modified clicks the software
 * answers to, as specs/shortcuts.md lists them, one accordion item per
 * place, each a table of what a key does and the key as this platform
 * writes it, at the end where the eye looks it up. The rows here are the
 * document's, row for row, and a test holds them to it.
 */

import { el, accordion } from './dom.js';
import { APPLE } from './platform.js';

/** The sections of specs/shortcuts.md in its order, each row with the key as a Mac keyboard writes it and as a PC keyboard writes it. */
export const SECTIONS = [
  {
    name: 'Everywhere',
    rows: [
      { mac: '⌘S', pc: 'Ctrl S', does: 'Saves the edit, or the project to a file' },
      { mac: '⌘Enter', pc: 'Ctrl Enter', does: 'Finishes the edit, the picking or the diagram' },
      { mac: '⌘Z', pc: 'Ctrl Z', does: 'Undoes the last change' },
      { mac: '⇧⌘Z', pc: 'Ctrl Y, Shift Ctrl Z', does: 'Redoes it' },
      { mac: '⌘F', pc: 'Ctrl F', does: 'Focuses the filter, opening the navigator if folded' },
      { mac: 'Escape', pc: 'Escape', does: 'Closes the innermost thing open' },
      { mac: 'Tab', pc: 'Tab', does: 'Moves to the next control' },
    ],
  },
  {
    name: 'The tree',
    rows: [
      { mac: '↑ ↓', pc: '↑ ↓', does: 'Selects the row above or below' },
      { mac: '→', pc: '→', does: 'Opens the folder, or moves into it' },
      { mac: '←', pc: '←', does: 'Closes the folder, or moves to its parent' },
      { mac: 'Home, End', pc: 'Home, End', does: 'Selects the first or last row' },
      { mac: 'Enter, Space, F2', pc: 'Enter, Space, F2', does: 'Edits the selection, or renames the folder' },
      { mac: 'Double click', pc: 'Double click', does: 'Edits the entity, or renames the folder' },
      { mac: '⌘⌫, Delete', pc: 'Delete', does: 'Deletes the selection, asking first' },
      { mac: '⌥↑ ⌥↓', pc: 'Alt ↑ Alt ↓', does: 'Moves the selection up or down among its siblings' },
      { mac: 'Drag', pc: 'Drag', does: 'Files the row where it is dropped' },
      { mac: '⇧F10', pc: 'Shift F10, Menu', does: 'Opens the context menu' },
      { mac: 'Escape', pc: 'Escape', does: 'Clears the filter, in the filter' },
    ],
  },
  {
    name: 'The selection',
    rows: [
      { mac: '⇧↑ ⇧↓, ⇧click', pc: 'Shift ↑ ↓, Shift click', does: 'Extends the selection from the anchor' },
      { mac: '⌘↑ ⌘↓', pc: 'Ctrl ↑ ↓', does: 'Moves the focus, leaving the selection' },
      { mac: '⌘Space, ⌘click', pc: 'Ctrl Space, Ctrl click', does: 'Adds the focused row, or removes it' },
      { mac: '⇧Space', pc: 'Shift Space', does: 'Selects from the anchor to the focused row' },
      { mac: '⇧⌘Home, ⇧⌘End', pc: 'Ctrl Shift Home, Ctrl Shift End', does: 'Selects from the focused row to the first or last' },
      { mac: '⌘A', pc: 'Ctrl A', does: 'Selects every row shown' },
      { mac: '⇧⌘A', pc: 'Ctrl Shift A', does: 'Selects the focused row and everything under it' },
      { mac: 'Escape', pc: 'Escape', does: 'Returns to the anchor alone' },
    ],
  },
  {
    name: 'The clipboard',
    rows: [
      { mac: '⌘X', pc: 'Ctrl X', does: 'Cuts the selection, a second time forgets the cut' },
      { mac: '⌘C', pc: 'Ctrl C', does: 'Copies the selection' },
      { mac: '⌘V', pc: 'Ctrl V', does: 'Pastes into the selection' },
      { mac: 'Escape', pc: 'Escape', does: 'Forgets the cut or the copy' },
    ],
  },
  {
    name: 'The relationships',
    rows: [
      { mac: 'Click, Space', pc: 'Click, Space', does: 'Picks the row, or unpicks it' },
      { mac: '↑ ↓, Home, End', pc: '↑ ↓, Home, End', does: 'Moves the focus among the rows' },
      { mac: '⇧click', pc: 'Shift click', does: 'Picks or unpicks the range' },
      { mac: '⌘A', pc: 'Ctrl A', does: 'Picks every candidate shown' },
      { mac: 'Enter', pc: 'Enter', does: 'Does nothing while picking' },
      { mac: 'Enter, Space', pc: 'Enter, Space', does: 'Selects the entity, on a graph box' },
    ],
  },
  {
    name: 'The editor',
    rows: [
      { mac: 'Enter, Space', pc: 'Enter, Space', does: 'Opens the rating dialog, on a rating' },
    ],
  },
  {
    name: 'The library',
    rows: [
      { mac: '↑ ↓', pc: '↑ ↓', does: 'Highlights the row above or below' },
      { mac: '→ ←', pc: '→ ←', does: 'Opens or closes the row' },
      { mac: 'Space, click on the box', pc: 'Space, click on the box', does: 'Picks the row and everything under it' },
      { mac: '⌥Space, ⌥click', pc: 'Alt Space, Alt click', does: 'Picks the row alone' },
      { mac: 'Click on the text', pc: 'Click on the text', does: 'Highlights the row' },
    ],
  },
  {
    name: 'The panes',
    rows: [
      { mac: 'Click', pc: 'Click', does: 'Folds or opens the navigator, on its chevron' },
      { mac: 'Click', pc: 'Click', does: 'Folds or opens the relationship pane, on its chevron' },
      { mac: '← →', pc: '← →', does: 'Moves the splitter 16 pixels' },
      { mac: 'Double click', pc: 'Double click', does: 'Returns the splitter to its preset' },
      { mac: '← →, Home, End', pc: '← →, Home, End', does: 'Moves between the tabs, in a tab bar' },
      { mac: 'Click', pc: 'Click', does: 'Brings the next hidden tab into view, on a tab bar\'s chevron' },
      { mac: 'Hold', pc: 'Hold', does: 'Scrolls the tabs until released, on a tab bar\'s chevron' },
      { mac: 'Wheel', pc: 'Wheel', does: 'Scrolls the tabs sideways, on a tab bar that holds hidden tabs' },
    ],
  },
  {
    name: 'The metamodel',
    rows: [
      { mac: 'Wheel', pc: 'Wheel', does: 'Zooms about the pointer' },
      { mac: '+ -', pc: '+ -', does: 'Zooms in or out' },
      { mac: '0', pc: '0', does: 'Fits the whole diagram' },
      { mac: '↑ ↓ ← →', pc: '↑ ↓ ← →', does: 'Pans' },
      { mac: 'Drag', pc: 'Drag', does: 'Pans' },
    ],
  },
  {
    name: 'The dialogs',
    rows: [
      { mac: 'Enter', pc: 'Enter', does: 'Runs the default action, or the focused button\'s' },
      { mac: 'Enter, Space', pc: 'Enter, Space', does: 'Sorts the table, on a column head' },
    ],
  },
  {
    name: 'The menu bar',
    rows: [
      { mac: 'Enter, Space, ↓', pc: 'Enter, Space, ↓', does: 'Opens the menu' },
      { mac: '← →', pc: '← →', does: 'Moves to the next menu' },
      { mac: '↑ ↓', pc: '↑ ↓', does: 'Moves to the next entry' },
      { mac: 'Home, End', pc: 'Home, End', does: 'Moves to the first or last entry' },
      { mac: 'Enter, Space', pc: 'Enter, Space', does: 'Runs the entry' },
    ],
  },
];

/**
 * @param {ReturnType<import('./dialog.js').createDialogs>} dialogs
 * @returns {Promise<void>}
 */
export async function showShortcuts(dialogs) {
  const table = (rows) =>
    el('table', { className: 'shortcuts-table' }, [
      el('tbody', {}, rows.map((row) => el('tr', {}, [el('td', { text: row.does }), el('td', { className: 'mono', text: APPLE ? row.mac : row.pc })]))),
    ]);
  await dialogs.open({
    title: 'Shortcuts',
    body: el('div', { className: 'shortcuts' }, SECTIONS.map((section) => accordion(section.name, table(section.rows)))),
  });
}
