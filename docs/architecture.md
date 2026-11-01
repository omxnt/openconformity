# Architecture

This document describes how the software in `app/` is built. It names the principles the code keeps, the layers and the modules in them, how a change travels from the user to the screen and to storage, where each kind of state lives, and how the page is divided. It is kept true as the code changes. The requirements in `specs/requirements.md` govern what the software does, and this document says how the code does it. A review in `reviews/` checks the code against it at one commit.

## 1. Principles

| Principle | What it means in the code | Held by |
|---|---|---|
| Static files | The software is HTML, CSS, JavaScript as ES modules, and assets, served as they are, with no build and no server code. | C-TEC-001, C-TEC-003, C-TEC-004, C-TEC-007, pinned |
| No dependencies | Every import is a relative path to a file of the software, and every asset is vendored with its record. | C-TEC-002, C-TEC-005, pinned |
| One owner of state | The store holds everything that outlives a render. A pane reads from it and a flow writes through it. | The store's interface |
| One way to change the model | Every mutation is a function of `model.js`, run inside a commit of the store. No other module writes to the node list or a parent. | Pinned |
| Pure below, page above | The lower layers never touch the page, so they run in the test shell as they run in the browser. | Section 2.2 |
| Text as text | Every string reaches the page through `textContent` or `setAttribute`, and no markup is parsed from text. | N-SEC-001, N-SEC-002, pinned |
| One construction pattern | Each module exports a factory that takes what it needs and returns its interface. `app.js` builds and connects them all, and nothing else does. | Section 6 |

## 2. Structure

### 2.1 The files

| Path | What it is |
|---|---|
| `index.html` | The page, its policy, the icon sprite and the empty regions the panes fill |
| `404.html` | The not-found page the host serves for an unknown path |
| `theme.js` | The theme set before the first paint, a classic script by necessity |
| `style.css` | The one stylesheet, Carbon's tokens copied in by value with each token's name beside it |
| `modules/` | The modules, one file each |
| `library/` | The library the software ships, as data and the acts read off it |
| `assets/` | Fonts, icons, marks and images, each folder with its origin and licence |
| `_headers` | The response headers the host sends, the policy among them |
| `.well-known/security.txt` | Where to report a vulnerability, in the form security tools read |
| `LICENSE.txt` | The software's licence, served beside it |
| `schema.json` | The project file's schema, a copy of `specs/schema.json`, served beside the software and linked from About |

### 2.2 Layers

The modules fall into seven layers. An import points down to a lower layer or stays within its own layer, never up. On 27 September 2026 no import pointed up and no import formed a cycle.

| No. | Layer | Touches the page | Modules | Lines |
|---|---|---|---|---|
| 1 | Definitions | No | metamodel, attributes, risk, icons, version, platform, text, library data, example | 7,087 |
| 2 | Model and rules | No | model, validator, files, history, queries, relate, records, project, fields, drawing, view-risk, view-safety, view-registry, xlsx, markdown, zip, library index | 3,480 |
| 3 | State | No | store, retention | 1,089 |
| 4 | Page parts | Yes | dom, overlay, dialog, menu, split, columns, multiselect, pane, rating, rating-cell, table-control, drawing-cell, drawing-editor, landing, about | 2,295 |
| 5 | Panes | Yes | shell, navigator, editor, relationships, graph, library, views, metamodel-pane | 4,298 |
| 6 | Coordination | Yes | flows, actions | 1,325 |
| 7 | Wiring | Yes | app | 183 |

Most of the first layer is data. The library and the example are about 6,000 lines of it, each a copy of its source in `sources/`.

### 2.3 The modules

| Module | Layer | What it owns |
|---|---|---|
| `metamodel.js` | 1 | The entity types and the relationship types allowed between them, with composition |
| `attributes.js` | 1 | The attributes of each entity type and of the project, transcribed from `specs/attributes.md` |
| `risk.js` | 1 | The three estimation methods of ISO/TR 14121-2 and their tables |
| `icons.js` | 1 | The glyph of each entity type, the folder and the project |
| `version.js` | 1 | The version and the phase |
| `platform.js` | 1 | Whether the platform is Apple's, read once |
| `text.js` | 1 | Counts and lists in words, said one way everywhere |
| `library/data.js` | 1 | The shipped library, a copy of `sources/library.json` |
| `example.js` | 1 | The example project, a copy of `sources/example.json` |
| `model.js` | 2 | The model and every change to it, each with a check and an act, and the index of each node's children |
| `validator.js` | 2 | The frozen transcription of each schema version, and the constraints the schema cannot express |
| `files.js` | 2 | Serialisation, the gates a file passes on the way in, and the migration chain |
| `history.js` | 2 | Undo and redo over snapshots of the model |
| `queries.js` | 2 | Derivations over the model for the flows, the actions and the panes |
| `relate.js` | 2 | What a pick means while picking |
| `records.js` | 2 | Records of related measures read against the model, and the findings |
| `project.js` | 2 | What the project's choices hide, and what a change of choice clears |
| `fields.js` | 2 | Reading and writing field values apart from the page |
| `drawing.js` | 2 | The XML parser and the drawing check |
| `type-columns.js` | 2 | A type's attributes as the columns of a row about one of its entities, read from the definitions |
| `view-risk.js` | 2 | The risk assessment as a description of sections, columns and rows |
| `view-safety.js` | 2 | The safety function specification as six tables over every function |
| `view-project.js` | 2 | The project and its revisions as the sheets the model workbook and the risk assessment open with |
| `view-model.js` | 2 | The model workbook, the project, its revisions, the messages, the relationships and the diagrams first, then a tab per entity type with the verification results after the system verifications |
| `view-registry.js` | 2 | The list of views in menu and tab order |
| `xlsx.js` | 2 | An Excel workbook written from tables of text |
| `markdown.js` | 2 | A Markdown document written from tables of text and figures |
| `zip.js` | 2 | A zip archive of text files, which the workbook and the Markdown bundle are |
| `library/index.js` | 2 | The acts the shipped library holds, as About names them |
| `store.js` | 3 | What is open, the selection, the session state, the history and the persistence |
| `retention.js` | 3 | IndexedDB behind a small interface, and an in-memory twin for the tests |
| `dom.js` | 4 | Element construction, tooltips, tab keys and the download |
| `overlay.js` | 4 | The one stack above the page for dialogs, menus and panels |
| `dialog.js` | 4 | Dialogs that resolve a promise, and the toast |
| `menu.js` | 4 | Popup menus drawn from lists of items |
| `split.js` | 4 | A row of panes with sashes between them, laid out as VS Code's split view |
| `multiselect.js` | 4 | The listbox under a set field |
| `pane.js` | 4 | The pieces every pane shares, the head's icon and search, the empty state and the notice |
| `rating.js` | 4 | The rating dialog with the method's figures |
| `rating-cell.js` | 4 | A rating group as one cell of the form |
| `table-control.js` | 4 | A table attribute, read and edited |
| `drawing-cell.js` | 4 | A diagram as a picture, opening at full size |
| `drawing-editor.js` | 4 | The draw.io session, the consent and the surface over the workspace |
| `landing.js` | 4 | The editor pane while no project is open |
| `about.js` | 4 | The About dialog's content |
| `shell.js` | 5 | The shell bar, its menus, the notices, the status bar and the rows of panes |
| `navigator.js` | 5 | The tree, its toolbar, drag and drop, and its keys |
| `editor.js` | 5 | The attributes of the selection, view-only until Edit and applied on Save |
| `relationships.js` | 5 | The relationship pane, its graph, its list, the picker rows and its Messages tab |
| `graph.js` | 5 | The neighbourhood graph and its layout |
| `library.js` | 5 | The library picker over the editor pane, its source the shipped library or a file picked for one opening |
| `views.js` | 5 | The views pane over the workspace |
| `metamodel-pane.js` | 5 | The metamodel over the workspace, zoomed and panned |
| `flows.js` | 6 | Every flow, a line of questions ending in one commit |
| `actions.js` | 6 | The one list of actions every menu and toolbar draws from |
| `app.js` | 7 | Building and connecting everything, and the global keys |

## 3. Behaviour

### 3.1 A change

1. The user acts through a menu, a toolbar, a key or a pane. Each surface calls an action from the one list, or a flow directly.
2. The flow asks what it must, through dialogs that resolve a promise, and stops if the user cancels.
3. The flow calls the store's commit with one function. The function runs the model's changes and returns an outcome.
4. On a refusal the store records nothing, writes nothing and redraws nothing, and the flow tells the user why in a toast. Each change of the model checks before it acts, and where a commit makes several changes and a later one refuses, the store puts back the model as the history holds it, with the counters as they were, so a refused change leaves the model as it was by construction. The import tries its copies on a copy first as well, since it asks a question before it commits.
5. On success the store takes a snapshot for the history, marks the project unsaved and writes the project to browser storage. Where changes come faster than writes, only the newest is written.
6. The store notifies its subscribers, and every pane redraws from what the store now holds.

### 3.2 Opening a file

1. The text is parsed with `JSON.parse`, the only parser of foreign data.
2. A file written by a newer version is refused.
3. A file invalid against its own schema version is refused, with what the validator found.
4. An older file is migrated one version at a time.
5. The file is replayed through the model's own functions, so it holds to the same rules an edit does.
6. Content under choices not in force is cleared after a question, and content this version does not know is stated.
7. The store replaces the project, and the history starts again from it.

Any error inside these steps ends in the same refusal, a statement and an unchanged project. The shipped library and the stored project pass steps 1 to 5.

### 3.3 Undo and redo

The history is a list of snapshots with a cursor. Undo and redo move the cursor and hand the store a fresh copy of the snapshot, so nothing that held the old model can change the restored one. The saved state is one pointer into the history, so returning to it by undo marks the project saved again.

### 3.4 Drawing

A pane subscribes to the store and rebuilds its content from it on every notification. A pane keeps no state of its own that outlives a render, except the column widths it holds for the session. Derived things, a rating's level, the records that no longer match, the rows of a view, are computed where they are shown and never stored.

## 4. State

| Kind | What it holds | Where it lives | Survives | In the history |
|---|---|---|---|---|
| Model | The project, its folders, entities, relationships and attributes | The store, and the retention record `project` in IndexedDB | A reload, and a file once saved | Yes |
| Session, with the project | The selection, the tree's expansion, the project row, whether the project is unsaved | The same record | A reload | No |
| Session, per tab | The relationship view, the collapsed panes, the tab per type, the open view, the pane layout, the consent to draw.io | Session storage | A reload in the same tab | No |
| Preference | The theme | Local storage | Until cleared | No |
| Set aside | A stored project that failed to load | The retention record `aside` | Until discarded | No |
| Transient | The relate picker, the library, the diagram editor, the messages, the column widths | Memory | Nothing | No |

Clear stored data removes every row above but the transient one, which a reload clears anyway.

## 5. The page

### 5.1 Regions

| Region | What fills it |
|---|---|
| Shell bar | The menus, undo and redo, the unsaved indicator, the metamodel, the theme and the phase |
| Notices | Statements about storage and restoration |
| Workspace | The navigator, the splitter, and the column of the editor over the relationship pane |
| Status bar | The model's size and the messages |
| Toasts | Remarks in passing, bottom right |
| Overlay | Dialogs, menus and panels, one stack above everything |

### 5.2 Modes

A mode covers panes and never opens a window. One browser tab holds one project, its history and its autosave.

| Mode | What it covers | The store's flag |
|---|---|---|
| Relate picker | The tree and the relationship pane mark what can be picked | `picker` |
| Library | The editor pane | `libraryOpen` |
| Messages | The relationship pane, as its third tab | `relationshipView` |
| View | The workspace, navigator included | `view` |
| Diagram editor | The workspace | `drawingOpen` |

While the diagram editor is open, every action stands disabled.

## 6. Conventions in the code

| Convention | What it looks like |
|---|---|
| Factories | `createStore`, `createFlows` and the rest take an object of what they need and return an object of functions. |
| Outcomes | A check or a change returns `{ ok: true }` or `{ ok: false, reason }`, the reason one sentence the user can read. |
| Pure parts exported | A module exports its pure functions so the tests can call them without a page. |
| Comments | A comment says what the code does. Why is written in `docs/decisions.md`. |
| Types | JSDoc types, with no TypeScript in the software and no build. They are checked, not trusted. `jsconfig.json` at the root turns the checker on for `app/modules` with strictness off, so VS Code shows a wrong type while editing, and TypeScript's own checker run over the plain files reports the same. A finding is a comment out of step with the code, or a bug the tests missed, and the checker reports nothing at a release. |
| Tokens | Colours, spacing and type sizes are Carbon's, copied into `style.css` by value, with the token's name in a comment. |

## 7. Tests

| Method | Technique | Where | What it reaches |
|---|---|---|---|
| Test | Headless | `tests/test-*.js`, run by `./run.sh` in the JavaScriptCore shell, or in Node where that shell is missing | The layers below the page, and the flows over a stub page |
| Inspection | Pin | `tests/test-pins.js` | Facts read from the source, the page and the file list, such as the policy, the imports and who writes filing |
| Demonstration | Drive | `tests/drives.py`, run by `python3 drives.py` with a local Chrome, or by hand where no drive exists yet | The panes in a real browser, driven over the DevTools pipe |
| Analysis | Review | `tests/manual.md` | The host, the accounts and the repository, read at each release |

The drives run with `python3 drives.py` from `tests/`. The script serves `app/` on a free local port, opens a fresh headless Chrome profile for each drive over the DevTools pipe, acts on the page as a user would, and reports each drive as passed or failed with any console error, exception or failed request the page raised, exiting non-zero when any drive fails. Each drive is named by its activity in `tests/manual.md`, whose Where column points to the script for the activities it covers and to the browser for those still driven by hand. Python's standard library and a local Chrome are all it needs, found at Chrome's usual path or through `CHROME`.

Both run on GitHub for every push to develop and main, from `.github/workflows/check.yml`, and a rule on main requires that check on the commit pushed. The committed `docs/verification.md` is the one the suite generates, and the check holds it so by failing when the document the suite just wrote differs from the committed one, whichever runtime wrote it.

The suite runs with `./run.sh` from `tests/`. The script uses the JavaScriptCore shell at its macOS path, or the path in `JSC`, and falls back to Node where neither exists, loading `tests/node.mjs` first, which defines `readFile`, `print` and `arguments` as the shell has them. The tests and the generator are written against those three and nothing else of either runtime, so no package is installed for either. The script exits non-zero when any test fails, or when neither runtime is found.

A full project file of each schema version stays in `tests/fixtures/` as `schema-N.json`, the example as saved by the software at that version and never edited after, so a migration from any version can always be tested against a real file. Version 1 is `schema-1.json`, and each later version adds its own file at the release that introduces it. Beside it, `schema-N-names.json` holds every name a file of that version can contain, the entity type codes, the relationship type ids with their ends, the attribute keys per type and the values of each choice and set, written once from the code and never edited after. A pin checks that every name on the list still exists in the code, so a rename or a removal fails the suite until the schema version goes up with a migration, as the rule on the file format requires. Additions pass.

Each activity carries an identifier, in the header of its test block or in a row of `tests/manual.md`, with the requirements it verifies. `tests/generate-verification.js` reads both and writes `docs/verification.md` at the end of every run, so the document is never edited by hand. Bringing the drives into the repository is the one open item the architecture review left.

## 8. Keeping it true

A change of the kind below updates the sections named in the same commit.

| Change | Sections to update |
|---|---|
| A new module, or one removed or renamed | 2.2, 2.3 |
| An import that would point up a layer | Do not make it. Move the shared part down instead. |
| A new kind of state, or state moved between stores | 4 |
| A new mode or a new region | 5 |
| A change to how a change, an open or an undo proceeds | 3 |
| A new convention adopted across the modules | 6 |

## 9. References

| No. | Reference | Link |
|---|---|---|
| [1] | openconformity, Requirements | [requirements.md](../specs/requirements.md) |
| [2] | openconformity, Security | [security.md](security.md) |
| [3] | openconformity, Verification | [verification.md](verification.md) |
| [4] | openconformity, Architecture review of September 2026 | [2026-09-27-architecture.md](../reviews/2026-09-27-architecture.md) |
