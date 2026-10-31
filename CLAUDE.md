## Project

The project is named `openconformity`. It is a free, open-source, browser-based tool for CE marking of machinery under the Machinery Regulation (EU) 2023/1230, inspired by Model-Based Systems Engineering (MBSE).

## Stack

- Vanilla HTML, CSS, and JavaScript as ES modules
- No frameworks, libraries, or third-party code
- No build step, package manager, or server-side code
- No network requests at runtime unless the user consents
- Third-party assets self-hosted and open-licensed

## Design

The interface follows the IBM Carbon Design System, its colour tokens, spacing scale, type scale, and component patterns. Token values are copied into the CSS. The Carbon packages are not used. IBM Plex Sans is the typeface for prose and IBM Plex Mono for identifiers. Carbon Icons is the icon set. Both are vendored as files, nothing is imported or fetched.

## Structure

    app/            the published software
    site/           the published project site
    specs/          the specification and the schema
    docs/           the formal documents, kept current
    reviews/        every review asked for, each against a state of the code
    sources/        the sources in editable formats
    tests/          headless tests for the software
    temp/           the working material, meant to go

## Publishing

    app/        →   app.openconformity.org
    site/       →   openconformity.org

## Documents

| File | What it is | Read when |
|---|---|---|
| `specs/requirements.md` | Requirements specification | Building or changing the software |
| `specs/metamodel.md` | Entity types and relationships | Working with entities or relationships |
| `specs/attributes.md` | Attributes per entity type | Working with entity attributes |
| `specs/references.md` | How a reference is written | Writing or checking a reference attribute |
| `specs/project.schema.json` | Project file specification | Working with the project schema file |
| `docs/about.md` | Background, principles, and scope | Needing context on the project |
| `docs/decisions.md` | Decision log and rationale | Proposing something undiscussed |
| `docs/architecture.md` | Layers, modules, state and the page | Adding or moving a module |
| `docs/security.md` | Security model, threats and controls | Changing what enters, leaves or is stored |
| `docs/verification.md` | Each requirement mapped to its tests | Adding a requirement or a test block |
| `specs/shortcuts.md` | Every keyboard path through the software | Adding or changing a key |
| `specs/release.md` | Release procedure | Making a release |
| `specs/template.md` | Document form and structure | Writing or updating a document |

## Verification

Run the test suite with `./run.sh` from `tests`, and every file must report all checks passed. Run the drives with `python3 drives.py` from `tests`, and every drive must pass. Then run a local server with `python3 -m http.server 8000` from `app`, open the page, and check the browser console shows no errors or warnings.

## Rules

- **Present, then ask:** Summarise what would change, file by file and sized to one commit, and wait for a go. Only an unambiguous instruction to act, such as "implement X now", skips the asking. A question, a maybe, or a what do you think is presented and asked about, and when in doubt, ask.

- **Change exactly what was agreed:** After the go, make that change and nothing more, then give the commit line. The protected documents are never edited, their text is proposed for the user to paste.

- **The specification governs:** The requirements and the metamodel say what the software does and what a model contains. Everything else in `specs/`, the data in `sources/` and the documents in `docs/` follow them, and whatever disagrees with them is wrong or out of date.

- **Never commit or push:** The user runs every git command and reviews every change before it enters the repository. A proposed commit line is one subject in the user's voice, with no body and no trailer.

- **Never invent domain content:** Inferring intent from the request is fine. Filling gaps with hazards, requirements, standards content, or calculations nobody asked for is not.

- **Guard the file format:** Schema version 1 is published with v1.0.0-beta.1, and a version 1 file must always open with its meaning intact. A change to the file's structure bumps the schema version and adds a migration, as F-PER-004 and F-PER-008 require. A renamed attribute key or choice value counts as such a change, since the schema leaves attributes open. Any such change is flagged before it is proposed.

- **Push back on bad instructions:** If the user is wrong, or a better approach exists, say so and wait for a go.

- **Keep rationale out of comments:** Comments say what the code does. The reasoning goes in the reply, where it can be reviewed.

- **Write plain prose:** Short sentences, one claim each. No em dashes, and no colons or semicolons as joints, in documents, in the interface and in the reply. Help text is one plain sentence.

- **One word for one thing:** Use the vocabulary the requirements and the interface already use, and never introduce a synonym for a concept that has a name.