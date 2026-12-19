# Origin

IBM Carbon icons, vendored from the official package. The glyphs are inlined
as an SVG sprite in `index.html`; no file in this folder is loaded at
runtime. The folder holds the repository source of every glyph the sprite
carries, and both grow as the interface does.

| Package | Version | Source |
|---|---|---|
| @carbon/icons | 11.85.0 | https://github.com/carbon-design-system/carbon/tree/main/packages/icons |

Each glyph is taken at its 16 px optical size where the package provides
one, and at 32 px otherwise. No icon in this set is a company logo or a
brand mark: Carbon publishes those under `logo--*` names, and the Apache 2.0
licence does not extend to the trademarks they represent, so none of them is
used.

License: Apache License 2.0, see LICENSE.txt.

## Mapping

| Symbol | Carbon icon | Size | File |
|---|---|---|---|
| `i-theme-light` | `light` | 16 | `light.svg` |
| `i-theme-dark` | `asleep` | 16 | `asleep.svg` |
| `i-menu` | `menu` | 16 | `menu.svg` |
| `i-close` | `close` | 32 | `close.svg` |
| `i-information` | `information` | 16 | `information.svg` |
| `i-warning` | `warning--alt` | 16 | `warning--alt.svg` |
| `i-warning-circle` | `warning` | 16 | `warning.svg` |
| `i-chevron-left` | `chevron--left` | 16 | `chevron--left.svg` |
| `i-chevron-right` | `chevron--right` | 16 | `chevron--right.svg` |
| `i-chevron-down` | `chevron--down` | 16 | `chevron--down.svg` |
| `i-chevron-up` | `chevron--up` | 16 | `chevron--up.svg` |
| `i-save` | `save` | 16 | `save.svg` |
| `i-elm` | `cube` | 32 | `cube.svg` |
| `i-act` | `user` | 16 | `user.svg` |
| `i-tsk` | `task` | 32 | `task.svg` |
| `i-phs` | `time` | 32 | `time.svg` |
| `i-leg` | `scales` | 32 | `scales.svg` |
| `i-hst` | `book` | 32 | `book.svg` |
| `i-osp` | `catalog` | 32 | `catalog.svg` |
| `i-cas` | `certificate--check` | 32 | `certificate--check.svg` |
| `i-ntb` | `building` | 32 | `building.svg` |
| `i-haz` | `warning--alt` | 16 | `warning--alt.svg` |
| `i-scn` | `flash` | 32 | `flash.svg` |
| `i-prm` | `security` | 32 | `security.svg` |
| `i-saf` | `chip` | 32 | `chip.svg` |
| `i-esr` | `paragraph` | 32 | `paragraph.svg` |
| `i-hsr` | `bookmark` | 32 | `bookmark.svg` |
| `i-osr` | `tag` | 32 | `tag.svg` |
| `i-req` | `list--checked` | 32 | `list--checked.svg` |
| `i-ver` | `checkmark--outline` | 32 | `checkmark--outline.svg` |
| `i-folder` | `folder` | 32 | `folder.svg` |
| `i-catalogue` | `archive` | 32 | `archive.svg` |
| `i-project` | `portfolio` | 32 | `portfolio.svg` |
| `i-metamodel` | `model--alt` | 32 | `model--alt.svg` |
| `i-search` | `search` | 16 | `search.svg` |
| `i-new-entity` | `add` | 32 | `add.svg` |
| `i-new-folder` | `folder--add` | 32 | `folder--add.svg` |
| `i-new-related` | `add--child-node` | 32 | `add--child-node.svg` |
| `i-add-relationship` | `create-link` | 32 | `create-link.svg` |
| `i-remove-relationship` | `unlink` | 32 | `unlink.svg` |
| `i-edit` | `edit` | 32 | `edit.svg` |
| `i-delete` | `trash-can` | 32 | `trash-can.svg` |
| `i-arrow-left` | `arrow--left` | 16 | `arrow--left.svg` |
| `i-move-up` | `arrow--up` | 16 | `arrow--up.svg` |
| `i-move-down` | `arrow--down` | 16 | `arrow--down.svg` |
| `i-cut` | `cut` | 32 | `cut.svg` |
| `i-copy` | `copy` | 32 | `copy.svg` |
| `i-paste` | `paste` | 32 | `paste.svg` |
| `i-undo` | `undo` | 32 | `undo.svg` |
| `i-redo` | `redo` | 32 | `redo.svg` |
| `i-new-project` | `document--add` | 32 | `document--add.svg` |
| `i-open-project` | `folder--open` | 32 | `folder--open.svg` |
| `i-import` | `document--import` | 32 | `document--import.svg` |
| `i-view-list` | `list` | 32 | `list.svg` |
| `i-launch` | `launch` | 16 | `launch.svg` |
| `i-email` | `email` | 32 | `email.svg` |
| `i-checkmark` | `checkmark` | 32 | `checkmark.svg` |
| `i-error-filled` | `error--filled` | 16 | `error--filled.svg` |
| `i-error` | `error` | 32 | `error.svg` |
| `i-warning-filled` | `warning--filled` | 16 | `warning--filled.svg` |
| `i-checkmark-filled` | `checkmark--filled` | 16 | `checkmark--filled.svg` |
| `i-keyboard` | `keyboard` | 32 | `keyboard.svg` |
| `i-zoom-in` | `zoom--in` | 32 | `zoom--in.svg` |
| `i-zoom-out` | `zoom--out` | 32 | `zoom--out.svg` |
| `i-fit` | `fit-to-screen` | 32 | `fit-to-screen.svg` |

The three status glyphs are Carbon's status indicators, shown in the
support colours. The warning glyph's inner path — the mark inside the
circle, which the package ships transparent — is filled gray-100 in the
sprite, as Carbon draws the warning indicator so the mark stands on the
yellow in either theme.

These three, the keyboard and the three zoom glyphs were taken from
@carbon/icons 11.88.0, the version current when they were added; the earlier
glyphs stay as taken from 11.85.0.
