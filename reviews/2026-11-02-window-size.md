# Window size review

A review of how the software adapts to the size of the browser window, against the code at `d0b24bc` on 2 November 2026. It states what the software does today, what Carbon, VS Code, four other design systems, three web applications with panes, and WCAG 2.2 say about the same questions, and where they agree. It closes with a proposal for the work, each rule marked as Carbon's, another source's or ours. One decision is taken as given. A pane's content has a fixed size and scrolls inside its pane. The sources were read on 2 November 2026 from their documentation and their source code. The usage pages of Carbon for IBM Products sit behind an IBM login and were not read.

## 1. The software today

### 1.1 The page and its floors

The body holds a least size of 999 by 324 pixels, the sum of the panes' floors and the two bars. The body also sets `overflow: hidden`. The root element sets no overflow of its own, so the browser hands the body's overflow to the window. A window under 999 by 324 is therefore cut at its edge and cannot be scrolled by a wheel, a trackpad or a scrollbar. F-APP-001 asks for the workspace to scroll instead [30]. Drive V-DEM-002 passes only because it scrolls the page by script.

The measurements below were taken in headless Chrome with the example loaded.

| Window | What lies past the edge, out of reach |
|---|---|
| 900 by 560 | The theme button, the Beta tag, Edit entity, the relationship head's three buttons and the end of the status bar |
| 1100 by 700, library open | Import and Cancel, since the library's floor is 1278 and the navigator cannot fold while it is open |
| 800 by 500, view open | Close, Export and the right chevron of the view's tabs, since a view holds the floors of the panes it covers |

At 400% zoom a 1280 pixel screen is 320 CSS pixels wide. The software then loses the same controls, which fails Success Criterion 1.4.10 [29] and with it N-ACC-001 [30].

### 1.2 Where each floor comes from

| Floor | Size | Set by | Can it give way? |
|---|---|---|---|
| Navigator | 341 | Its toolbar of eight buttons and the fold chevron | It folds to a 32 pixel rail |
| Column | 657 | The relationship head while picking with the filter open | Yes. The head needs 335 at rest and 462 while picking. |
| Library tree | 341 | The navigator's floor, borrowed | Yes. The tree has no toolbar. |
| Preview | 594 | The Safety Function's tab row | Yes. The row already scrolls by its chevrons. |
| Editor, down | 65 | Its head and its tab row | No |
| Relationship pane, down | 185 | One row of the graph | It folds to its 33 pixel head |

The shell bar needs 509 pixels, or 664 while Unsaved changes shows. The status bar needs 415 at rest. Both are held to the panes' 999 because they sit in the body.

### 1.3 Smaller findings

The editor head's identifier wraps at the column's floor, "LEG-" over "001", in a one-line head. The entity's name in a head ends in an ellipsis but shows no full text on hover. The status bar's list of selected identifiers does the same. While picking, the relationship pane's held height also counts as its floor, so a window shrunk during picking keeps the column at its old height. The stylesheet ends with a stray `}` at line 1934. It does no harm today, but the browser would drop the first rule added after it.

## 2. What the sources say

### 2.1 Carbon

**The shell header.** "As a header scales down to fit smaller screen sizes, header links and menus should collapse into a left-panel hamburger menu" [1]. The global header pattern puts it as "On narrow screens when there is no room for header links" [2]. In the code the header's navigation shows from 1056 pixels up, and the menu button below that [3]. No rule hides or shortens the header name or the global actions at any width [3]. A global action is a 48 by 48 icon button [3]. Carbon documents navigation menus in the header and says nothing of a File, Edit, View and Help menu bar.

**Tabs.** "When your page requires more tabs that can fit or needs to adapt to a new browser size, line and contained tabs should become scrollable. Left and right arrows appear to help navigate the user through tabs that might be off-page" [4]. Tabs "should not wrap to multiple lines or stack on top of each other" [4]. "Line and tab labels do not need truncation since these types of tabs allow for horizontal scrolling" [4]. The arrows are 40 pixels for line tabs and stay out of the focus order [5].

**Truncation.** "Truncated items always include a browser tooltip on hover to show the entire string" [6]. "There must be at least four characters of non-truncated content in a truncated string" [6]. Long user-generated or platform-generated item names may be truncated [6]. "Truncation should not be used on page headers, titles, labels, error messages, validation messages, or notifications" [6]. Carbon's own page header, migrated for version 12, truncates its title and shows the whole in a tooltip [11].

**Buttons.** "We do not recommend truncating a button label." A label too long for its button should wrap to a second line instead [7]. Icon-only buttons suit cases where "There is insufficient space and multiple actions, therefore a toolbar using icon buttons is required", and "a tooltip is always required" [7]. Carbon says nothing of a labelled button turning icon-only as space shrinks.

**Overflow menus.** "Use the overflow menu component when additional options are available to the user but there is a space constraint." "When there are more than three interactive icons, consider moving less important ones into the overflow menu" [8]. Its default name is "Options" [13]. In Carbon for IBM Products, the ActionBar keeps icon buttons in order while they fit and moves the first that does not, and every one after it, into an overflow menu [12]. ButtonSetWithOverflow turns a whole set of buttons into one menu button once they no longer fit side by side [12].

**Search in a toolbar.** An open table search "stretches until it meets the actions on the right" [9].

**Panels and least widths.** Carbon states no least supported width. 320 pixels is where its small breakpoint starts. "When flexible panels expand, they either condense both the content and the grid or they push content beyond the edge of the browser" [10]. The website has nothing on resizable panes or split views. A resizer exists only in code migrated for version 12. Carbon has no guidance for status bars.

### 2.2 VS Code

**Least sizes.** The desktop window has a least size of 400 by 270, a fixed constant [14]. Each part has a fixed least size, not one measured from its content. The side bar's is 170 wide, the panel's 300 by 77, and the editor's 220 by 70 [14]. No published reason was found for any of these numbers. The editor gives up its own least width first, so the side parts keep theirs. When the window is smaller than all the least sizes together, each row of parts clips and scrolls along its own axis with its own scrollbar [14]. That is derived from the code and was not observed. The body and the workbench set `overflow: hidden` and no least size, so in a browser this is the only mechanism.

**Hiding parts.** VS Code never hides a part because the window is small. A part snaps closed only when the user drags it under half its least size [14].

**The menu bar.** Menus that do not fit fold from the end into a "More" menu, its button showing the ellipsis glyph. Once most of them have folded, the bar becomes a single hamburger button [15]. In release 1.70 VS Code went straight to the hamburger, then "After hearing user feedback, we switched back to the old menu bar folding behavior until most of the menu is collapsed, and only then switch to the hamburger menu" [16].

**Tabs and headers.** Editor tabs scroll by default, and wrapping and shrinking are settings [17]. A view's title ends in an ellipsis, and its description gives way before its title [18]. Most header toolbars do not move actions out by width. Actions are split up front between those always shown and those always in a "More Actions..." menu [14].

**The status bar.** It clips. Items that do not fit wrap onto a second line that the bar's height hides [18].

### 2.3 Other design systems

**Fluent 2.** "Tablists don't wrap; if there isn't enough room, additional tabs go into an overflow menu" [20]. A toolbar "will never wrap onto a second line" and its last place becomes an overflow button [20]. The Overflow utility hides the lowest priority first and trailing items first among equals. Pinned items never hide [19].

**Spectrum.** Tabs that do not fit collapse all at once into a picker [21]. An action group may first hide the text of every button and show icons alone, and only if that still does not fit move items into a menu. "The labels will be automatically shown in tooltips when collapsed" [21]. "In a small breakpoint, the product name can be hidden to allow room for additional actions" [22].

**Material Design 3.** "When a set of tabs cannot fit on screen, use scrollable tabs" [23]. "If there's not enough space for all items, put them in an overflow menu in the trailing slot" [24]. Layouts change the number of panes by breakpoint, one pane under 600, two from 840 [25]. "Don't truncate or wrap label text" on buttons [25].

**Primer.** Navigation tabs first drop their icons and then move items into a More menu one by one [26]. An action bar moves buttons into an overflow menu from the end and keeps their order there [26]. Pages adapt "without loss of information or functionality, starting at ... Minimum viewport width: 320px" [27]. Primer keeps labels and drops icons, the reverse of Spectrum.

### 2.4 Web applications with panes

JupyterLab moves toolbar items from the end into an ellipsis menu as they stop fitting. Its menu bar moves trailing menus into a "..." menu [28]. Its panes hold their least sizes inside a shell that hides overflow, so below them the shell clips. That is inferred from the code. Word for the web collapses commands into a More options menu depending on the width. Google Docs and Figma offer only manual ways to hide their chrome. Their behaviour in narrow windows is not documented.

### 2.5 WCAG 2.2

N-ACC-001 requires WCAG 2.2 Level AA [30]. Success Criterion 1.4.10 Reflow is at that level. "Content can be presented without loss of information or functionality, and without requiring scrolling in two dimensions for ... Vertical scrolling content at a width equivalent to 320 CSS pixels" [29]. The exception is "parts of the content which require two-dimensional layout for usage or meaning". Its examples include "data tables" and "interfaces where it is necessary to keep toolbars in view while manipulating content", and "It is acceptable to provide two-dimensional scrolling for such parts of the content" [29].

## 3. Where the sources agree

| Question | Carbon | VS Code | The others | Agreement |
|---|---|---|---|---|
| Tab rows that do not fit | Scroll by arrows | Scroll | Scroll, overflow menu or picker | Never wrap. Carbon chooses scroll. |
| Toolbars that do not fit | Overflow menu, from the end | Fixed split into shown and More | Overflow menu, from the end | A trailing overflow button |
| Menus in the header | Collapse behind a menu button | Fold from the end, then a hamburger | Fold or a hamburger | The menus give way, not the name or the global actions |
| Panes in a small window | Push content past the browser's edge | Clip and scroll each row | Fewer panes by breakpoint | No source shrinks a pane below its least size |
| Truncation | With a tooltip, never on titles or labels | Titles and labels end in an ellipsis | With a tooltip or another way to read it | The full text must stay reachable |
| A labelled button turning icon-only | Silent | Silent | Spectrum yes, Primer the reverse | No agreement |
| Least window | None stated | 400 by 270 on the desktop | Primer 320 by 256 | WCAG sets 320 CSS pixels as the width that must work |

## 4. Proposal

### 4.1 The rules

1. The page is the window and never scrolls, as in VS Code and JupyterLab [14][28]. The shell bar and the status bar keep the window's width.
2. A floor comes only from controls that cannot give way. Content and tab rows never set one. This rule is ours. VS Code sets its least sizes by fixed numbers with no stated reason [14].
3. Under the floors the workspace scrolls both ways, keeping every control in reach. This is ours, near VS Code's scrolling rows [14] and Carbon's panels that push content past the browser's edge [10]. It meets F-APP-001 [30] as written.
4. Every tab row scrolls by its chevrons, the relationship pane's Graph, List and Messages included. This is Carbon's [4].
5. A name made by the user, the entity's name in a head, may end in an ellipsis, keeping at least four characters and showing the whole on hover. A label never ends in an ellipsis. This is Carbon's [6].
6. A button keeps its label whole, as Carbon asks [7]. The one exception is Unsaved changes in the shell bar, under rule 7.
7. The shell bar gives way in this order, and fits the 320 CSS pixels WCAG sets [29]. Unsaved changes shows its icon alone first. That is ours with Spectrum's precedent [21], and it brings the action to Carbon's own form, a 48 pixel icon button [3]. Next the four menus collapse behind one menu button when they do not fit. That is Carbon's [1], and VS Code's last step [15]. The Beta tag goes last, since About names the phase. That is ours. The wordmark and the theme button never change, as Carbon has it [3].

### 4.2 What each part does as the window narrows

| Part | As the window narrows | Whose rule |
|---|---|---|
| Relationship tabs | Scroll by a chevron, as every tab row does | Carbon [4] |
| Entity's name in a head | Ends in an ellipsis, the whole on hover | Carbon [6] |
| Type name in a head | Goes whole under a head width, the type's icon naming it on hover | Ours. Carbon forbids shortening a label [6] and is silent on hiding one. |
| Identifier in a head | Stays whole on one line | Ours, a fix |
| Edit entity, Cancel, Done, Import | Keep their labels | Carbon [7] |
| Picking count | Goes in a short head. The picks still show in the tree. | Ours |
| Open filter in a head | Narrows to the room left | Carbon's table search [9] |
| Navigator toolbar | Stays whole. Folding the navigator gives the room. | Ours, by choice. Every source would move its buttons into an overflow menu instead [8][12][19][26]. |
| Shell bar | Unsaved changes as an icon, then the menus behind one button, then the Beta tag gone | Rule 7 |
| Status bar count | Goes whole when the bar is short | Ours. A count is no name, so Carbon gives it no ellipsis [6]. |
| Status bar selection | Ends in an ellipsis, the whole on hover | Carbon [6] |
| Messages | Stays whole | Ours |
| View, metamodel, diagram editor | Hold their own head's floor and none of the panes' | Ours |

The floors that follow, as measured in the mockup [31]:

| Floor | Today | Proposed | Set by |
|---|---|---|---|
| Column | 657 | 360 | The picking head with the filter open, one tab with its chevron, the filter at 80, Cancel and Done |
| Navigator | 341 | 341 | Its toolbar |
| Library tree | 341 | 200 | Its filter and a readable row |
| Preview | 594 | 200 | Its head |
| The workspace scrolls under | 999 | 702, or 393 with the navigator folded | |
| With the library open | 1278 | 743 | |

### 4.3 The work in steps

1. **Floors from the heads.** The relationship tabs scroll by chevrons, and the head rules of 4.2 apply. The floors move to those in 4.2. The software shrinks with the window down to 702, or 393 folded.
2. **The page is the window.** The workspace scrolls under the floors, and a view, the metamodel and the diagram editor hold their own floors. The stray `}` goes. The patch saved in `temp/` holds most of this.
3. **The bars give way.** The shell bar follows rule 7, and the status bar follows 4.2.
4. **Picking.** The relationship pane's held height stops counting as its floor.

After these steps the bars work at 320 CSS pixels. The workspace still scrolls both ways under 393. That relies on the exception in 1.4.10 for interfaces that keep toolbars in view while content is worked on [29].

### 4.4 Choices to make

**The collapsed menus.** Carbon's own form is a left panel over the content listing the menus [1]. A menu button opening the four menus is a lighter form of it. `menu.js` groups items under headings but has no submenus. The four menus could open as one long menu, headed File, Edit, View and Help, of about 35 entries. Or `menu.js` could gain submenus, as VS Code's More menu uses [15]. Submenus are the better form, at the cost of new keyboard handling.

**The exception in 1.4.10.** Relying on the exception keeps the column at 360. Without it, the column would need to fit 287 pixels beside the folded navigator. The picking head with the filter open cannot fit that without the filter covering the tabs.

**The navigator.** Every source would let the toolbar overflow and the navigator narrow. Keeping it whole costs a scrolling workspace between 393 and 702 pixels while the navigator is open.

## 5. Not verified

What VS Code does under the sum of its least sizes was read from its code, not observed. The same holds for JupyterLab. The rendered table of Carbon's text toolbar pattern was not seen live. The IBM Products usage pages were not read. Some of the VS Code code read is on its development branch and may not be in a stable release. The narrow-window behaviour of Google Docs and Figma is not documented. The proposed floors were measured in a patched copy of the software, not in the software itself.

## 6. References

| No. | Reference | Link |
|---|---|---|
| [1] | Carbon, UI shell header, usage | https://carbondesignsystem.com/components/UI-shell-header/usage/ |
| [2] | Carbon, global header pattern | https://carbondesignsystem.com/patterns/global-header/ |
| [3] | Carbon, UI shell header styles | https://github.com/carbon-design-system/carbon/blob/main/packages/styles/scss/components/ui-shell/header/_header.scss |
| [4] | Carbon, tabs, usage and accessibility | https://carbondesignsystem.com/components/tabs/usage/ |
| [5] | Carbon, tabs styles | https://github.com/carbon-design-system/carbon/blob/main/packages/styles/scss/components/tabs/_tabs.scss |
| [6] | Carbon, overflow content pattern | https://carbondesignsystem.com/patterns/overflow-content/ |
| [7] | Carbon, button, usage | https://carbondesignsystem.com/components/button/usage/ |
| [8] | Carbon, menu buttons and overflow menu, usage | https://carbondesignsystem.com/components/menu-buttons/usage/ |
| [9] | Carbon, data table, usage | https://carbondesignsystem.com/components/data-table/usage/ |
| [10] | Carbon, 2x Grid, overview and usage | https://carbondesignsystem.com/elements/2x-grid/overview/ |
| [11] | Carbon, page header content, migrated for version 12 | https://github.com/carbon-design-system/carbon/blob/main/packages/react/src/components/PageHeader/PageHeaderContent.tsx |
| [12] | Carbon for IBM Products, ActionBar and ButtonSetWithOverflow | https://github.com/carbon-design-system/ibm-products/tree/main/packages/ibm-products/src/components |
| [13] | Carbon, overflow menu component | https://github.com/carbon-design-system/carbon/blob/main/packages/react/src/components/OverflowMenu/OverflowMenu.tsx |
| [14] | VS Code, window least size, workbench layout and split view | https://github.com/microsoft/vscode/blob/main/src/vs/base/browser/ui/splitview/splitview.ts |
| [15] | VS Code, menu bar | https://github.com/microsoft/vscode/blob/main/src/vs/base/browser/ui/menu/menubar.ts |
| [16] | VS Code, release notes 1.70 | https://code.visualstudio.com/updates/v1_70 |
| [17] | VS Code, workbench settings | https://github.com/microsoft/vscode/blob/main/src/vs/workbench/browser/workbench.contribution.ts |
| [18] | VS Code, status bar styles | https://github.com/microsoft/vscode/blob/main/src/vs/workbench/browser/parts/statusbar/media/statusbarpart.css |
| [19] | Fluent 2, overflow manager | https://github.com/microsoft/fluentui/blob/master/packages/react-components/priority-overflow/src/overflowManager.ts |
| [20] | Fluent 2, toolbar and tab list, usage | https://fluent2.microsoft.design/components/web/react/core/toolbar/usage |
| [21] | React Spectrum, action group and tabs | https://react-spectrum.adobe.com/react-spectrum/ActionGroup.html |
| [22] | Spectrum, app frame header | https://spectrum.adobe.com/foundations/app-frame/header-browsing-context |
| [23] | Material Design 3, tabs | https://m3.material.io/components/tabs/guidelines |
| [24] | Material Design 3, toolbars | https://m3.material.io/components/toolbars/guidelines |
| [25] | Material Design 3, breakpoints and buttons | https://m3.material.io/foundations/layout/breakpoints |
| [26] | Primer, underline nav and action bar | https://github.com/primer/design/blob/main/content/components/action-bar.mdx |
| [27] | Primer, responsive foundations | https://github.com/primer/design/blob/main/content/foundations/responsive.mdx |
| [28] | Lumino and JupyterLab, menu bar and toolbar | https://github.com/jupyterlab/lumino/blob/main/packages/widgets/src/menubar.ts |
| [29] | WCAG 2.2, Success Criterion 1.4.10 Reflow | https://www.w3.org/TR/WCAG22/#reflow |
| [30] | Requirements specification, F-APP-001 and N-ACC-001 | `specs/requirements.md` |
| [31] | The widths mockup | `temp/mockup-widths.html` |
