/**
 * The shell chrome: the theme, the shell bar's Project menu and theme
 * menu, the unsaved indicator, the session notices, and the pane
 * splitters. It reads the store, draws its menu from the one action list,
 * and touches no model content.
 */

import { openMenu } from './menu.js';
import { PHASE } from './version.js';
import { findings, messagesText, kindsOf, sizeText } from './records.js';
import { el, icon, tooltipOn } from './dom.js';
import { notice as paneNotice } from './pane.js';
import { createSplit } from './split.js';

/**
 * The theme in effect: the stored choice when one is set, else the system
 * preference. White is the fallback.
 * @param {string|null} choice  'white', 'g100', or null for the system
 * @param {boolean} systemPrefersDark
 * @returns {'white'|'g100'}
 */
export function effectiveTheme(choice, systemPrefersDark) {
  if (choice === 'white' || choice === 'g100') return choice;
  return systemPrefersDark ? 'g100' : 'white';
}

/**
 * What the shell's theme button offers: one click to the other theme,
 * wearing the glyph of the state it would switch to.
 * @param {'white'|'g100'} effective
 * @returns {{ next: 'white'|'g100', icon: string, label: string }}
 */
export function themeSwitch(effective) {
  return effective === 'g100'
    ? { next: 'white', icon: 'i-theme-light', label: 'Switch to the light theme' }
    : { next: 'g100', icon: 'i-theme-dark', label: 'Switch to the dark theme' };
}

/**
 * The browser tab's title: the project's name when it has one, the
 * software's alone otherwise.
 * @param {boolean} hasProject
 * @param {string} name
 * @returns {string}
 */
export function titleFor(hasProject, name) {
  const trimmed = name.trim();
  return hasProject && trimmed ? `${trimmed} · openconformity` : 'openconformity';
}

/**
 * Whether leaving costs something: while a mode holds work not yet
 * applied, an edit, a picking with picks, an import or a diagram, since
 * that work lives in the mode and nowhere else, and while there is
 * unsaved work that persistence is failing to keep. While the blob holds
 * the work, closing the tab loses nothing, and a prompt saying otherwise
 * would be a lie the user learns to dismiss.
 * @param {boolean} dirty
 * @param {boolean} persistFailed
 * @param {boolean} [draft]  whether a mode holds work not yet applied
 * @returns {boolean}
 */
export function shouldWarnBeforeUnload(dirty, persistFailed, draft = false) {
  return draft || (dirty && persistFailed);
}

/** The statement made when the stored session cannot be read back. */
export const RESTORATION_NOTICE = 'The previous session could not be restored.';
export const RESTORATION_DETAIL =
  'The stored project could not be read back, and a copy was set aside in browser storage.';

/** The statement made while the origin's storage stands nearly full. */
const STORAGE_NOTICE = 'Browser storage is nearly full.';
const STORAGE_DETAIL =
  'Save the project to a file so nothing is lost if storing stops.';

/** The statement made while storing the session keeps failing. */
export const PERSIST_NOTICE = 'Changes are not being stored in this browser.';
export const PERSIST_DETAIL =
  'Save the project to a file so nothing is lost.';

/**
 * @param {Object} context
 * @param {ReturnType<import('./store.js').createStore>} context.store
 * @param {ReturnType<import('./overlay.js').createOverlay>} context.overlay
 * @param {Array<import('./actions.js').Action>} [context.actions]
 * @param {(title: string, message: string) => void} [context.toast]
 * @param {() => void} [context.onMessages]  shows the Messages tab of the relationship pane, closing a view first
 * @param {() => boolean} [context.draft]  whether a mode holds work not yet applied, for the leave warning
 */
export function createShell({ store, overlay, actions = [], toast = () => {}, onMessages = () => {}, draft = () => false }) {
  const shellBar = document.getElementById('shell-bar');
  const menuButton = document.getElementById('shell-menu');
  const themeButton = document.getElementById('shell-theme');
  const themeIcon = document.getElementById('shell-theme-icon');
  const fileButton = document.getElementById('shell-file');
  const editButton = document.getElementById('shell-edit');
  const viewButton = document.getElementById('shell-view');
  const helpButton = document.getElementById('shell-help');
  const unsavedButton = /** @type {HTMLButtonElement} */ (document.getElementById('shell-unsaved'));
  const notices = document.getElementById('notices');
  const statusBar = document.getElementById('status-bar');
  const statusSize = document.getElementById('status-size');
  const statusSelection = document.getElementById('status-selection');
  const statusMessages = /** @type {HTMLButtonElement} */ (document.getElementById('status-messages'));
  const statusMessagesText = document.getElementById('status-messages-text');
  const actionById = new Map(actions.map((action) => [action.id, action]));
  const workspace = document.getElementById('workspace');
  const row = document.getElementById('workspace-row');
  const navigatorPane = document.getElementById('pane-navigator');
  const column = document.getElementById('workspace-column');
  const relationshipsPane = document.getElementById('pane-relationships');
  const editorPane = document.getElementById('pane-editor');
  const columnSplitter = document.getElementById('splitter-column');

  // --- Theme -----------------------------------------------------------

  const dark = document.defaultView.matchMedia('(prefers-color-scheme: dark)');

  function applyTheme() {
    const theme = effectiveTheme(store.theme(), dark.matches);
    document.documentElement.dataset.theme = theme;
    const offer = themeSwitch(theme);
    themeIcon.setAttribute('href', `#${offer.icon}`);
    tooltipOn(themeButton, offer.label, { align: 'end' });
  }

  dark.addEventListener('change', applyTheme);

  // One click flips the theme; the button wears the state it would
  // switch to.
  themeButton.addEventListener('click', () => {
    store.setTheme(themeSwitch(effectiveTheme(store.theme(), dark.matches)).next);
  });

  // --- The menu bar and the shell actions ------------------------------

  /**
   * @param {import('./actions.js').Action} action
   * @param {HTMLElement} anchor
   */
  function actionItem(action, anchor) {
    return {
      label: action.describe ? action.describe() : action.label,
      icon: action.icon,
      hint: action.hint,
      danger: action.danger,
      disabled: !action.enabled(),
      onPick: () => action.run({ anchor }),
    };
  }

  /**
   * The menu bar's menus in bar order, so the arrow keys can walk them.
   * @type {Array<{ button: HTMLElement, label: string, openIt: () => void }>}
   */
  const menubar = [];

  /**
   * @param {HTMLElement} button
   * @param {-1|1} step
   */
  function neighbourMenu(button, step) {
    const index = menubar.findIndex((held) => held.button === button);
    return menubar[(index + step + menubar.length) % menubar.length];
  }

  /**
   * A menubar button opening its menu, built fresh each time so
   * enablement and checks are live. The menu toggles on click and opens
   * on ArrowDown; ArrowLeft and ArrowRight walk the bar, moving between
   * the buttons when the menus are closed and between the open menus
   * when one is open. While the menus stand behind the menu button, each
   * opens against it.
   * @param {HTMLElement} button
   * @param {string} label
   * @param {() => Array<import('./menu.js').MenuItem>} build
   */
  function menubarMenu(button, label, build) {
    /** @type {import('./overlay.js').Entry|null} */
    let open = null;
    const openIt = () => {
      open = openMenu({
        overlay,
        label,
        anchor: shellBar.classList.contains('compact-menus') ? menuButton : button,
        items: build(),
        onArrow: (step) => neighbourMenu(button, step).openIt(),
        onClose: () => {
          open = null;
        },
      });
    };
    button.addEventListener('click', () => {
      if (open) overlay.close(open);
      else openIt();
    });
    button.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (!open) openIt();
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        neighbourMenu(button, event.key === 'ArrowLeft' ? -1 : 1).button.focus();
      }
    });
    menubar.push({ button, label, openIt });
  }

  // The file actions, then the example behind a separator: the way in
  // that replaces your work stands apart from the ones that save it.
  const fileGroups = ['project', 'example', 'browser'];
  menubarMenu(fileButton, 'File', () => {
    const items = [];
    let lastGroup = null;
    for (const action of actions.filter((offered) => offered.menubar && fileGroups.includes(offered.group))) {
      if (lastGroup !== null && action.group !== lastGroup) items.push({ separator: true });
      lastGroup = action.group;
      items.push(actionItem(action, fileButton));
    }
    return items;
  });

  // Everything that changes the model, separated as the action groups
  // separate.
  const modelGroups = ['edit', 'create', 'library', 'arrange', 'clipboard', 'select', 'history', 'delete'];
  menubarMenu(editButton, 'Edit', () => {
    const items = [];
    let lastGroup = null;
    for (const action of actions.filter((offered) => modelGroups.includes(offered.group) && offered.menubar !== false)) {
      if (lastGroup !== null && action.group !== lastGroup) items.push({ separator: true });
      lastGroup = action.group;
      items.push(actionItem(action, editButton));
    }
    return items;
  });

  // The views of the model, and nothing else: the theme has its own
  // button in the bar and the relationship pane its own tabs, each
  // showing its state where it acts.
  menubarMenu(viewButton, 'View', () =>
    actions.filter((offered) => offered.group === 'views').map((action) => ({ ...actionItem(action, viewButton), checked: action.checked() }))
  );

  /** @param {string} url */
  function openLink(url) {
    window.open(url, '_blank', 'noopener');
  }

  // About and the metamodel act in the tool; behind the separator,
  // everything leaves it, the launch glyph marks each external link,
  // and the email stands apart the way the demo held it.
  menubarMenu(helpButton, 'Help', () => [
    ...actions.filter((action) => action.menubar && action.group === 'help').map((action) => ({ ...actionItem(action, helpButton), ...(action.checked ? { checked: action.checked() } : {}) })),
    { separator: true },
    { label: 'Project site', icon: 'i-launch', onPick: () => openLink('https://openconformity.org') },
    { label: 'Source on GitHub', icon: 'i-launch', onPick: () => openLink('https://github.com/omxnt/openconformity') },
    { label: 'Follow on LinkedIn', icon: 'i-launch', onPick: () => openLink('https://www.linkedin.com/company/openconformity') },
    { separator: true },
    {
      label: 'Write an email',
      icon: 'i-email',
      onPick: () => {
        window.location.href = 'mailto:info@openconformity.org';
      },
    },
  ]);

  // While the bar has no room for the four menus they stand behind the
  // menu button: it opens a menu naming the four, and each opens its own
  // menu in the same place, the arrow keys walking them as on the bar.
  tooltipOn(menuButton, 'Menu');
  /** @type {import('./overlay.js').Entry|null} */
  let menusOpen = null;
  const openMenus = () => {
    menusOpen = openMenu({
      overlay,
      label: 'Menu',
      anchor: menuButton,
      items: menubar.map((held) => ({ label: held.label, onPick: () => held.openIt() })),
      onClose: () => {
        menusOpen = null;
      },
    });
  };
  menuButton.addEventListener('click', () => {
    if (menusOpen) overlay.close(menusOpen);
    else openMenus();
  });
  menuButton.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    if (!menusOpen) openMenus();
  });

  const saveAction = actions.find((action) => action.id === 'save');
  if (saveAction) {
    unsavedButton.addEventListener('click', () => {
      if (saveAction.enabled()) saveAction.run({ anchor: unsavedButton });
    });
    tooltipOn(unsavedButton, 'Save project…', { align: 'end', label: 'Unsaved changes, save the project' });
  }
  const betaTag = document.getElementById('shell-beta');
  const aboutAction = actions.find((action) => action.id === 'about');
  if (betaTag && aboutAction) {
    betaTag.textContent = PHASE;
    betaTag.addEventListener('click', () => aboutAction.run({ anchor: betaTag }));
  }

  // --- Notices ---------------------------------------------------------

  let restorationDismissed = false;

  /**
   * @param {'info'|'warning'} kind
   * @param {string} title
   * @param {string} text
   * @param {(() => void)|null} onDismiss
   * @param {Array<import('./actions.js').Action>} [buttons]  actions offered on the notice, as ghost buttons after the text
   */
  function notice(kind, title, text, onDismiss, buttons = []) {
    const actions = buttons.map((action) => {
      const button = el('button', { className: action.danger ? 'ghost-button ghost-danger' : 'ghost-button', text: action.label, attributes: { type: 'button' } });
      button.addEventListener('click', () => {
        if (action.enabled()) action.run({});
      });
      return button;
    });
    return paneNotice(kind, title, text, { actions, onDismiss });
  }

  function renderNotices() {
    notices.textContent = '';
    if (store.restoration() === 'failed' && !restorationDismissed) {
      const offered = store.hasAside() ? ['save-aside-copy', 'discard-aside'].map((id) => actionById.get(id)).filter(Boolean) : [];
      notices.appendChild(
        notice(
          'info',
          RESTORATION_NOTICE,
          RESTORATION_DETAIL,
          () => {
            restorationDismissed = true;
            renderNotices();
          },
          offered
        )
      );
    }
    if (store.persistFailed()) {
      notices.appendChild(notice('warning', PERSIST_NOTICE, PERSIST_DETAIL, null));
    } else if (store.storageNearlyFull()) {
      notices.appendChild(notice('warning', STORAGE_NOTICE, STORAGE_DETAIL, null));
    }
  }

  // --- The status bar --------------------------------------------------

  if (statusMessages) statusMessages.addEventListener('click', () => onMessages());

  /**
   * What is true right now: the model's size, and the messages while
   * there are any, the button opening them over the relationship pane.
   */
  function renderStatus() {
    if (!statusBar) return;
    statusBar.hidden = !store.hasProject();
    if (statusBar.hidden) return;
    const model = store.model();
    statusSize.textContent = sizeText(model);
    const chosen = store.selected();
    if (statusSelection) statusSelection.textContent = chosen.length > 1 ? `${chosen.join(', ')} selected` : '';
    const found = findings(model);
    statusMessages.hidden = found.length === 0;
    // The corner stands down under any mode, as every action but the mode's own does, so a mode is left by its own buttons.
    statusMessages.disabled = store.mode() !== null;
    statusMessagesText.textContent = messagesText(found);
    for (const stale of statusMessages.querySelectorAll('.status-icon')) stale.remove();
    const glyphs = { error: 'i-error', warning: 'i-warning-circle', info: 'i-information' };
    for (const kind of kindsOf(found).reverse()) {
      const glyph = icon(glyphs[kind]);
      glyph.classList.add('status-icon', `kind-${kind}`);
      statusMessages.prepend(glyph);
    }
  }

  // The selection, cut short, carries the whole of itself as the browser's tooltip on hover.
  statusSelection?.addEventListener('pointerenter', () => {
    if (statusSelection.scrollWidth > statusSelection.clientWidth) statusSelection.title = statusSelection.textContent;
    else statusSelection.removeAttribute('title');
  });

  // --- Fitting the bars to the window ----------------------------------

  /**
   * The shell bar gives way in order while its parts do not fit the
   * window: Unsaved changes shows its icon alone, then the four menus
   * stand behind the menu button, then the Beta tag goes. The wordmark
   * and the theme button stay whole.
   */
  const SHELL_STEPS = ['compact-unsaved', 'compact-menus', 'compact-tag'];
  function fitShellBar() {
    shellBar.classList.remove(...SHELL_STEPS);
    for (const step of SHELL_STEPS) {
      if (shellBar.scrollWidth <= shellBar.clientWidth) return;
      shellBar.classList.add(step);
    }
  }

  /** The status bar's count of the model goes whole while the bar is short of room, before the selection shortens, the messages whole. */
  function fitStatusBar() {
    statusBar.classList.remove('compact');
    if (statusBar.hidden) return;
    statusBar.classList.toggle('compact', statusBar.scrollWidth > statusBar.clientWidth || statusSelection.scrollWidth > statusSelection.clientWidth);
  }

  /** Both bars fitted again, on every change of the window and every render, as Unsaved changes and the status text come and go. */
  const fitBars = () => {
    fitShellBar();
    fitStatusBar();
  };
  new ResizeObserver(fitBars).observe(document.body);

  // --- Splitters -------------------------------------------------------

  /** The editor's floor: the 33px head and the 32px tab bar, the entity named and its tabs in reach, the form scrolling beneath. While picking the editor is held at its head alone, the entity named and Edit entity stood down, the sash gone, and the relationship pane takes the rest of the column, its head at the filter row's 32 so the two rules run level with the navigator's. */
  const EDITOR_FLOOR = 65;
  const EDITOR_HEAD = 33;
  /** The navigator's floor and preset: the toolbar, its 4px padding, eight 32px buttons, three 1px dividers with 8px margins, the 2px gaps and the chevron, 341 pixels measured. */
  const NAVIGATOR_FLOOR = 341;
  /** The relationship pane's floor: one row in the graph, the 33px head, the host's 16px padding and the graph's 16px margin above and below, a 64px card and its 24px strip. */
  const RELATIONSHIPS_FLOOR = 185;
  /** The column's floor: the relationship pane's head at its least, while picking, the tab strip at 136px, the 16px gap, the filter stood down at 32px, Cancel at 75.5px and Done at 65.5px, 325 pixels measured. The content beneath scrolls inside its pane. */
  const COLUMN_FLOOR = 325;
  /** The library tree's floor: its filter, and an entry's chevron, checkbox, glyph and identifier, which end at 165px, with the start of its name, 200 pixels. It opens at the navigator's width every time, and a double click returns it there. */
  const TREE_FLOOR = 200;
  const TREE_PRESET = 341;
  /** The preview's floor: the widest tab any entity shows, Characteristics at 128.3px, between the strip's two 40px chevrons, 209 pixels measured. Its head's Nothing to preview takes 153. */
  const PREVIEW_FLOOR = 209;
  /** The navigator folded is its rail, one button wide; the relationship pane folded is its head. A drag under a pane's fold point, half its floor, folds it, and a drag back past the point opens it again. */
  const NAVIGATOR_RAIL = 32;
  const NAVIGATOR_FOLD = 170;
  const RELATIONSHIPS_HEAD = 33;
  const RELATIONSHIPS_FOLD = 92;
  const RELATIONSHIPS_PRESET = 337;

  // The panes of the workspace are laid out as VS Code's split view lays
  // its views out, every pane with an explicit size and a drag cascading
  // from the pane beside the sash. Across, the navigator and the column,
  // or with the library open the navigator, the library tree and the
  // preview. Down the column, the editor and the relationship pane.
  const kept = store.layout();
  /**
   * The row across is never shorter than the column's floor as it stands,
   * which the split sets on the column, so a window shorter than the
   * column scrolls the workspace with the navigator running its length.
   * The split sets the row's least width itself.
   */
  const floorRow = () => {
    row.style.minHeight = column.style.minHeight;
  };
  /** The sizes the user sets are kept for the session; the panes that take the rest have no size of their own to keep. */
  const keep = (sizes) => {
    store.setLayout({ navigator: sizes.navigator, relationships: sizes.relationships });
  };
  const mainSash = { element: document.getElementById('splitter-main') };
  const navigatorSpec = {
    name: 'navigator',
    element: navigatorPane,
    size: Number.isFinite(kept.navigator) ? kept.navigator : NAVIGATOR_FLOOR,
    floor: () => NAVIGATOR_FLOOR,
    held: () => (store.navigatorCollapsed() ? NAVIGATOR_RAIL : null),
    preset: NAVIGATOR_FLOOR,
    fold: { point: NAVIGATOR_FOLD, collapsed: () => store.navigatorCollapsed(), collapse: (state) => store.setNavigatorCollapsed(state) },
  };
  const columnSpec = { name: 'column', element: column, size: COLUMN_FLOOR, floor: () => COLUMN_FLOOR, takesChange: true };
  const across = createSplit({ container: row, axis: 'x', onChange: keep });
  across.setPanes([navigatorSpec, columnSpec], [mainSash]);

  const relationshipsSpec = {
    name: 'relationships',
    element: relationshipsPane,
    size: Number.isFinite(kept.relationships) ? kept.relationships : RELATIONSHIPS_PRESET,
    floor: () => RELATIONSHIPS_FLOOR,
    held: (space) => (store.picker() !== null ? space - EDITOR_HEAD : store.relationshipsCollapsed() ? RELATIONSHIPS_HEAD : null),
    preset: RELATIONSHIPS_PRESET,
    fold: { point: RELATIONSHIPS_FOLD, collapsed: () => store.relationshipsCollapsed(), collapse: (state) => store.setRelationshipsCollapsed(state) },
  };
  const down = createSplit({ container: column, axis: 'y', onChange: keep });
  down.setPanes(
    [{ name: 'editor', element: editorPane, size: EDITOR_FLOOR, floor: () => EDITOR_FLOOR, held: () => (store.picker() !== null ? EDITOR_HEAD : null), takesChange: true }, relationshipsSpec],
    [{ element: columnSplitter, locked: () => store.picker() !== null, hidden: () => store.picker() !== null }]
  );

  /**
   * The library's tree, sash and preview join the row across while the
   * library is open, and leave it when it closes.
   * @param {{ tree: HTMLElement, sash: HTMLElement, preview: HTMLElement } | null} parts
   */
  function arrangeLibrary(parts) {
    if (parts === null) {
      across.setPanes([navigatorSpec, columnSpec], [mainSash]);
      return;
    }
    across.setPanes(
      [
        navigatorSpec,
        { name: 'libraryTree', element: parts.tree, size: TREE_PRESET, floor: () => TREE_FLOOR, preset: TREE_PRESET },
        { name: 'preview', element: parts.preview, size: PREVIEW_FLOOR, floor: () => PREVIEW_FLOOR, takesChange: true },
      ],
      [mainSash, { element: parts.sash }]
    );
  }

  // --- Wiring ----------------------------------------------------------

  let wasFailingToPersist = false;

  // A mode that opens a folded navigator opens it at its floor, and a
  // picking that opened a folded relationship pane leaves it at its
  // default, open: the opening is the user's, by the mode, and stays. A
  // pane that was open keeps the height it had.
  let wasNavigatorFolded = store.navigatorCollapsed();
  let wasRelationshipsFolded = store.relationshipsCollapsed();
  let wasPicking = store.picker() !== null;
  /** @returns {{ across: false | 'fold', down: false | 'fold' | 'takeover' }}  which rows a fold or a picking changed since the last render, so they settle with motion */
  function settleModes() {
    const folded = store.navigatorCollapsed();
    const relationshipsFolded = store.relationshipsCollapsed();
    const picking = store.picker() !== null;
    if (wasNavigatorFolded && !folded && (picking || store.libraryOpen())) navigatorSpec.size = NAVIGATOR_FLOOR;
    if (wasPicking && !picking && store.pickingOpenedRelationships()) relationshipsSpec.size = RELATIONSHIPS_PRESET;
    /** @type {{ across: false | 'fold', down: false | 'fold' | 'takeover' }} */
    const changed = { across: wasNavigatorFolded !== folded ? 'fold' : false, down: wasPicking !== picking ? 'takeover' : wasRelationshipsFolded !== relationshipsFolded ? 'fold' : false };
    wasNavigatorFolded = folded;
    wasRelationshipsFolded = relationshipsFolded;
    wasPicking = picking;
    return changed;
  }

  function render() {
    applyTheme();
    workspace.dataset.mode = store.mode() ?? '';
    const foldChanged = settleModes();
    renderNotices();
    renderStatus();
    unsavedButton.hidden = !store.dirty();
    unsavedButton.disabled = !(actions.find((action) => action.id === 'save')?.enabled() ?? false);
    relationshipsPane.classList.toggle('collapsed', store.relationshipsCollapsed());
    navigatorPane.classList.toggle('collapsed', store.navigatorCollapsed());
    across.layout({ animate: foldChanged.across });
    if (!store.libraryOpen()) down.layout({ animate: foldChanged.down });
    floorRow();
    fitBars();
    document.title = titleFor(store.hasProject(), store.model().name);

    if (wasFailingToPersist && !store.persistFailed()) {
      toast('Storing works again', 'The project is stored in this browser again.');
    }
    wasFailingToPersist = store.persistFailed();
  }

  // The browser's own leave-prompt, kept for the cases where leaving
  // still costs something.
  document.defaultView.addEventListener('beforeunload', (event) => {
    if (!shouldWarnBeforeUnload(store.dirty(), store.persistFailed(), draft())) return;
    event.preventDefault();
  });

  store.subscribe(render);
  render();

  return { render, arrangeLibrary };
}
