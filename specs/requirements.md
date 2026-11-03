# Requirements

This document specifies the requirements the software is implemented and verified against. The conventions define how a requirement is written and identified, and the four classes that follow state the constraints, the graphical profile, the functional behaviour, and the non-functional qualities. Each requirement carries an identifier, a syntax, and a rationale.

## 1. Conventions

### 1.1 Terms

The requirements use the following terms with the meanings given here. Terms the metamodel defines, the entity types, relationship types, and pillars, are used as it defines them and are not repeated.

| Term | Meaning |
|---|---|
| the software | The application these requirements specify, as delivered to a browser. |
| the user | The person operating the software in a browser. |
| the host | The origin that serves the software's files. Fetching the software is a request to the host. |
| model | The entities, relationships, and attribute values a user has recorded about one product, held in memory while the software runs. |
| project file | The single file the software writes and reads to hold a model, valid against the project schema. |
| template | A project file the maintainer publishes beside the software for the user to open as a starting point. |
| attribute | A named value an entity carries, as defined for its type in the attributes document. |
| drawing | An attribute value holding an SVG document. One the drawing editor made carries the editor's own model inside it. |
| drawing editor | The external application the software opens to create or edit a drawing. |
| drawing size limit | The largest drawing the software accepts, 512 kilobytes. |
| view | A presentation of the model the software generates for reading or export, and not part of the model. |
| browser storage | The storage a browser keeps for the software's origin, in which the software persists working state on the user's device. |
| session storage | Browser storage that lasts for one browser session and is cleared when it ends. |
| working state | The open project, the selection, and whatever else the software restores when it is opened again. |
| external application | Software at another origin that the software hosts in a frame and talks to. |
| external service | The origin an external application is served from. A function that uses one names it. |
| user data | Anything the user enters or the software derives from it. This covers the model, its content, drawings, and the user's choices in the software. |
| library | A project file used as a source of entities to import into the open project. A catalogue is a library the software ships. |
| record | The protective measures related to an entity when its judgement was last saved, held in the entity as the ground the judgement was made on. |

### 1.2 Characteristics

Each requirement shall be written following the INCOSE characteristics [1].

| No. | Characteristic | Description |
|---|---|---|
| C1 | Necessary | The need or requirement statement defines capability, characteristic, constraint, or quality factor needed or required to satisfy a lifecycle concept, need, source, or higher-level requirement. |
| C2 | Appropriate | The specific intent and amount of detail of the need or requirement statement is appropriate to the level (the level of abstraction, organization, or system architecture) of the entity to which it refers. |
| C3 | Unambiguous | Need and requirement statements must be stated such that their intent is clear and can be interpreted in only one way by all intended audiences. |
| C4 | Complete | The need statement sufficiently describes the necessary capability, characteristic, constraint, conditions, or quality factor to meet the lifecycle concept or source from which it was transformed. The requirement statement sufficiently describes the necessary capability, characteristic, constraint, conditions, or quality factor to meet the need, source, or higher-level requirement from which it was transformed. |
| C5 | Singular | The need or requirement statement should state a single capability, characteristic, constraint, or quality factor. |
| C6 | Feasible | The need or requirement can be realized within entity constraints (for example: cost, schedule, technical, legal, ethical, safety) with acceptable risk. |
| C7 | Verifiable | The need statement is structured and worded such that its realization can be validated to the approving authority’s satisfaction. The requirement statement is structured and worded such that its realization can be verified to the approving authority’s satisfaction. |
| C8 | Correct | The need statement must be an accurate representation of the lifecycle concept or source from which it was transformed. The requirement statement must be an accurate representation of the need, source, or higher-level requirement from which it was transformed. |
| C9 | Conforming | Statements and expressions of individual needs and requirements should conform to an approved standard pattern and style guide or standard for writing and managing needs and requirements. |

### 1.3 Syntax

Each requirement shall be written using the EARS syntax [2], and be tagged with the type of pattern which was used.

| Type | Description | Syntax | Example |
|---|---|---|---|
| Generic | The clauses of a requirement written in EARS always appear in the same order. The EARS ruleset states that a requirement must have zero or many preconditions, zero or one trigger, one system name, and one or many system responses. The application of the EARS notation produces requirements in a small number of patterns, depending on the clauses that are used. | `While <optional pre-condition>, when <optional trigger>, the <system name> shall <system response>` | N/A |
| Ubiquitous | Ubiquitous requirements are always active (so there is no EARS keyword) | `The <system name> shall <system response>`| The mobile phone shall have a mass of less than XX grams. |
| State driven | State driven requirements are active as long as the specified state remains true and are denoted by the keyword While. | `While <precondition(s)>, the <system name> shall <system response>` | While there is no card in the ATM, the ATM shall display “insert card to begin”. |
| Event driven | Event driven requirements specify how a system must respond when a triggering event occurs and are denoted by the keyword When. | `When <trigger>, the <system name> shall <system response>`| When “mute” is selected, the laptop shall suppress all audio output. |
| Optional feature | Optional feature requirements apply in products or systems that include the specified feature and are denoted by the keyword Where. | `Where <feature is included>, the <system name> shall <system response>` | Where the car has a sunroof, the car shall have a sunroof control panel on the driver door. |
| Unwanted behaviour | Unwanted behaviour requirements are used to specify the required system response to undesired situations and are denoted by the keywords If and Then. | `If <trigger>, then the <system name> shall <system response>` | If an invalid credit card number is entered, then the website shall display “please re-enter credit card details”. |
| Complex | The simple building blocks of the EARS patterns described above can be combined to specify requirements for richer system behaviour. Requirements that include more than one EARS keyword are called Complex requirements. Complex requirements for unwanted behaviour also include the If-Then keywords. | `While <precondition(s)>, When <trigger>, the <system name> shall <system response>` | While the aircraft is on ground, when reverse thrust is commanded, the engine control system shall enable reverse thrust. |

### 1.4 Rationale

Each requirement shall have a rationale, see the SEBoK guidelines [3].

> "The use of the rationale attribute helps communicate why the requirement is needed, any assumptions made, the source of numbers, the results of related design studies, or any other related supporting information. This supports further requirements analysis and decomposition, as well as identifying the source of any requirement value."

### 1.5 Identifier

Each requirement shall have a unique identifier of the form `CLASS-GROUP-NNN`. Once the document is issued, identifiers are append-only, so a requirement that is removed is not reissued under the same identifier. While the document is in draft, identifiers may be reorganised.

| Field | Meaning |
|---|---|
| `CLASS` | The requirement class. |
| `GROUP` | The group within the requirement class. |
| `NNN` | The sequential number within the group. |

### 1.6 Template

Each requirement shall be written using the template below.

```markdown
#### CLASS-GROUP-NNN Requirement title

`syntax`

Requirement text.

> *Requirement rationale.*
```

## 2. Constraints

### 2.1 Project

---

#### C-PRJ-001 Project name

`ubiquitous`

The project shall be named "openconformity".

> *Short for "open-source conformity assessment", meaning free and open-source software for the process by which a product is shown to meet European product legislation.*

---

#### C-PRJ-002 Domain name

`ubiquitous`

The project shall use the domain `openconformity.org`.

> *The domain is the name. The .org top-level domain signals a non-commercial, public-interest project rather than a commercial product.*

---

#### C-PRJ-003 Project licence

`ubiquitous`

The project shall be licensed under the `EUPL-1.2`.

> *A copyleft licence that keeps derivatives open, covers documents and diagrams as well as code, and holds up under EU law.*

---

#### C-PRJ-004 Funding model

`ubiquitous`

The project shall not be supplied in the course of a commercial activity.

> *Supplied outside any commercial activity, the project stays outside the scope of the Product Liability Directive and the Cyber Resilience Act, which apply to software placed on the market in the course of a commercial activity. Such activity covers, among other things, advertising, paid features, and sponsorship.*

---

#### C-PRJ-005 Standards content

`ubiquitous`

The project shall not reproduce copyrighted content from harmonised standards.

> *Standards are sold by national standardisation bodies and their content is protected. The harmonised standards lists published in the Official Journal of the European Union give standard references and titles, which are public and may be used. Anything beyond that, including clause text, tables, figures, and Annex ZA mappings, is treated as protected unless established otherwise.*

---

#### C-PRJ-006 Vulnerability reporting

`ubiquitous`

The project shall publish a private way to report a vulnerability, stating what is in scope, which versions are supported, and when a report is acknowledged.

> *A tool that opens files from anywhere will receive reports, and a report made in public reaches every user before a fix does. A private channel with a stated scope sends a report about the drawing editor to its maker and a report about the software to the maintainer. A stated response aim tells the reporter what to expect.*

### 2.2 Development

---

#### C-DEV-001 Source repository

`ubiquitous`

The source shall be maintained in a public GitHub repository.

> *GitHub is a common platform. Public development keeps the source open and the history inspectable, consistent with the licence.*

---

#### C-DEV-002 Hosting platform

`ubiquitous`

The software shall be hosted on Cloudflare Pages.

> *Cloudflare Pages serves the static files directly from the GitHub repository at no cost, with global distribution and nothing to maintain.*

---

#### C-DEV-003 Metamodel source

`ubiquitous`

The metamodel shall be maintained as Mermaid text in `specs/metamodel.md`.

> *Mermaid is a text format, so the diagram in the document is its own source, renders wherever the document is read, and cannot drift from an exported image. Being text, it constrains no tool. Any editor serves, and the repository diff shows every change to the model.*

---

#### C-DEV-004 Identity source

`ubiquitous`

The identity shall be maintained in Figma.

> *Figma is a common design tool with a free tier. The source lives in the repository as a .fig file and exports to SVG, PNG, or JPEG for use in the project.*

---

#### C-DEV-005 Software address

`ubiquitous`

The software shall be served at `app.openconformity.org`.

> *The software is served on its own subdomain, separate from the project site at the root domain. The two are deployed independently, and the software is self-contained so that it can equally be served from anywhere else.*

---

#### C-DEV-006 Release verification

`ubiquitous`

The project shall merge to main only a commit on which the test suite reports every check passed and the page opens with no console error or warning.

> *The host serves what main holds the moment it is pushed, with no step between. The source pins catch a change that widens what the software exposes, a new fetch, a frame, or markup built from text, and they catch it only when they run. The console check reaches what the pins cannot, a policy violation the browser reports at runtime.*

---

#### C-DEV-007 Deployment integrity

`ubiquitous`

The project shall deploy the software so that the host serves every file byte for byte as the released commit holds it.

> *With no build step the deployed software is the source, which lets anyone check what they run against what they can read. A host offers features that break this, minification, analytics injection, script loaders, and obfuscation, each placing code on the software's origin that the page's policy cannot tell from the software's own.*

---

#### C-DEV-008 Change review

`ubiquitous`

The project shall merge to main only a change the maintainer has reviewed.

> *The host serves main the moment it is pushed, so the review is the one step between a change and the user. The release check catches what a test can reach, and the review catches what it cannot, a vendored asset, a changed policy, a new fetch. Nothing else reads a change before it is live.*

---

#### C-DEV-009 Account protection

`ubiquitous`

The project shall protect every account that can change the repository or the host with a second factor.

> *A commit under the maintainer's name from a compromised account is the one way a hostile change reaches the user without a review, and the host deploys it within minutes. A second factor is the cheapest control against it and the one every platform offers.*

---

#### C-DEV-010 Production deployment only

`ubiquitous`

The project shall deploy the software from main alone, with no preview deployment reachable at another address.

> *A preview address is another origin, where a user who followed a link could store a project unknowingly and lose it when the preview is gone. The host's setting that turns previews off is the only thing standing between a push to develop and a public copy, and nothing requires it.*

### 2.3 Technical

---

#### C-TEC-001 Technology stack

`ubiquitous`

The software shall be built with HTML, CSS, and JavaScript only.

> *Native browser languages, understood directly by every modern browser with no transpilation.*

---

#### C-TEC-002 No dependencies

`ubiquitous`

The software shall not include third-party code (frameworks or libraries).

> *No third-party libraries or frameworks means no supply chain to secure and no dependency to rot, which a solo maintainer can neither audit nor keep current.*

---

#### C-TEC-003 No build process

`ubiquitous`

The software shall run directly from its source files, with no build step or package manager.

> *The files in the repository are the files the browser runs. Nothing is compiled, bundled, or installed, so the deployed software is exactly the source, and anyone can serve it by copying the folder.*

---

#### C-TEC-004 JavaScript modules

`ubiquitous`

The software shall organise its JavaScript as native ES modules, except a script that must run before the stylesheet loads.

> *ES modules give modular structure, with explicit imports and exports, without a bundler. This is what makes the no-build stack workable at scale. The alternatives, a single large file or global scripts, do not scale for a maintainer.*

---

#### C-TEC-005 Third-party assets

`optional feature`

Where the software uses third-party assets, they shall be self-hosted, open-licensed, and recorded with their source, version, and licence.

> *Assets such as typefaces or icons carry no code the browser runs, so they are allowed where third-party code is not. The browser still parses them, and the record is what lets a copy be checked against its release. Self-hosting keeps the software self-contained and avoids requests to third-party servers, and open licensing keeps redistribution compatible with the EUPL.*

---

#### C-TEC-006 Browser-based

`ubiquitous`

The software shall run in a web browser, with no installation required.

> *The browser is the delivery platform. The user reaches the software by opening a URL, with nothing to install, update, or maintain on their machine. This is the root technical constraint from which the stack, build, and dependency constraints follow.*

---

#### C-TEC-007 No server-side code

`ubiquitous`

The software shall consist of static files only, with no server-side code.

> *The host serves files and executes nothing. With no server-side code there is nowhere for user data to be received, processed, or stored remotely, which makes the privacy and operation qualities structurally guaranteed rather than promised. It also rules out any server functions the hosting platform would otherwise permit.*

---

#### C-TEC-008 External application

`optional feature`

Where the software uses an external application, the application shall be separately hosted, neither included nor bundled with the software, and used only through a sandboxed frame.

> *C-TEC-002 keeps third-party code out of the software's files, and an external application stays out of them. It is another application the software talks to, not a library it runs. How the frame is sandboxed is a security requirement (N-SEC-004), and stating the boundary here spares the next reader the argument.*

## 3. Graphical

### 3.1 Identity

---

#### G-IDN-001 Wordmark

`ubiquitous`

The wordmark shall be "openconformity" set as below.

| Property | Value |
|---|---|
| Typeface | Bai Jamjuree |
| Weight | Medium, 500 |
| Case | Lower |
| Letter spacing | 0% |
| Colour | `#161616` |

> *The name is the identity. A square sans reads as engineering without being cold, and a weight above regular gives the mark presence at the size it appears in the shell. On a dark ground the mark is shown light, as the favicon is.*
> 
---

#### G-IDN-002 Favicon

`ubiquitous`

The favicon shall be an isometric cube cut out of a filled circle, rendered dark on a light background and light on a dark one.

> *A favicon is too small to render the wordmark legibly, and a cube is the simplest form of a system element. Cutting rather than drawing it makes the mark one shape in one colour, so it inverts cleanly and what shows through is whatever it sits on.*

### 3.2 System

---

#### G-SYS-001 Design system

`ubiquitous`

The software shall follow the IBM Carbon Design System, its colour tokens, spacing scale, type scale, and component patterns.

> *A design system removes a class of decisions and gives the interface a consistency that would otherwise be arrived at slowly and unevenly. Carbon is built for dense professional software, is open-licensed, and can be self-hosted.*

---

#### G-SYS-002 Prose typeface

`ubiquitous`

The software shall render prose text in IBM Plex Sans.

> *A humanist sans keeps prose legible at interface sizes. It is the typeface of the design system, is open-licensed, and can be self-hosted.*

---

#### G-SYS-003 Data typeface

`ubiquitous`

The software shall render identifiers and data values in IBM Plex Mono.

> *A monospace face marks machine-referenceable content, such as identifiers, clauses, and values, as distinct from prose at a glance.*

---

#### G-SYS-004 Iconography

`ubiquitous`

The software shall use Carbon Icons for its iconography.

> *The icon set belongs to the same design system as the typeface and the tokens, so the interface reads as one thing. Its coverage is wide enough for the entity types, and it is open-licensed and self-hosted.*

---

#### G-SYS-005 Pane layout

`ubiquitous`

The software shall present the panes arranged as below.

```
┌─────────────────────────────────────────────────────────┐
│  Shell bar                                              │
├───────────────────┬─────────────────────────────────────┤
│  Navigator pane   │  Editor pane                        │
│                   │                                     │
│  Tree of          │  Attributes of the                  │
│  the model        │  selected entity                    │
│                   │                                     │
│                   ├─────────────────────────────────────┤
│                   │  Relationship pane                  │
│                   │                                     │
│                   │  Relationships of the               │
│                   │  selected entity                    │
├───────────────────┴─────────────────────────────────────┤
│  Status bar                                             │
└─────────────────────────────────────────────────────────┘
```

> *The layout gives each concern of the work its own pane, one to navigate the model, one to edit the selected entity, and one to work with its relationships. Each pane acts on what the navigator has selected, so the tree stays visible at full height while the editor and relationships share the column beside it. The status bar under the panes states what is true right now, the model's size and its messages.*

## 4. Functional

### 4.1 Application

---

#### F-APP-001 Small viewport

`unwanted behaviour`

If the viewport is smaller than the supported viewport, then the software shall keep every pane at its floor and scroll the workspace to reach what lies beyond the viewport.

> *Below the supported viewport the panes cannot all be in view at once. A pane's floor is the least its controls need once its tabs scroll and its names shorten, and its content never sets one, since content scrolls inside its pane. Holding the floors and scrolling the workspace keeps every control in reach, where a notice shut the door and a shrinking layout would clip the controls the floors protect.*

---

#### F-APP-002 Direct entry

`ubiquitous`

The software shall present the workspace on entry, without a homepage, wizard, or project setup prompt.

> *The software is the destination, not a page in front of it. A first visit opens the workspace with no project, and the editor pane offers the ways into one, a new project, a saved file, or the example. Information about the project is available from within the software rather than ahead of it.*

---

#### F-APP-003 Bars in view

`ubiquitous`

The software shall keep every function of the shell bar and the status bar within reach at viewport widths down to 320 CSS pixels.

> *The shell bar and the status bar hold the menus, the theme, the state of the work and the messages, the way into everything else, so a narrow window or a page zoomed to 400% must still reach them. WCAG 2.2 [4] sets 320 CSS pixels as the width where content works without loss. The bars give way rather than scroll, a label going to its icon and the menus behind one button, and the workspace beneath scrolls both ways under its floors, which Reflow allows for interfaces that keep their toolbars in view while content is worked on.*

### 4.2 Session

---

#### F-SES-001 Working state

`event driven`

When the software is opened, the software shall restore the working state of the previous session.

> *The user returns to what they left. Losing the open project and the selection on every visit would make the software unusable for work that spans more than one sitting.*

---

#### F-SES-002 Model retention

`event driven`

When the model changes, the software shall persist the change in browser storage.

> *Work survives closing the software without a save, as a drawing survives closing draw.io. Browser storage is retained at the browser's and the user's discretion, and is cleared with site data, so the saved project file remains the durable record. Persisting on change, rather than on close, means a crash loses nothing either.*

---

#### F-SES-003 Browser removal

`event driven`

When the user clears stored data, the software shall confirm first, stating what is lost, and shall then delete everything it keeps in browser storage, the project, any copy set aside, the session state, and the user's choices.

> *A borrowed or shared machine must be left with nothing. The browser's own site-data clearing does the same, but from outside the software and only for those who know where to look, and clearing history alone does not reach site data at all. An action in the software makes the wipe explicit and complete. A project saved to a file is the user's and is not touched.*

---

#### F-SES-004 Restoration failure

`unwanted behaviour`

If the working state of the previous session cannot be restored, then the software shall state so, keep the stored state aside unchanged, and offer to save it to a file or to discard it.

> *The stored state can hold the only copy of unsaved work, and a state that fails to load is not the same as no state. Setting it aside rather than deleting it keeps the work recoverable, and stating the failure means an empty workspace is never left unexplained. The copy stays until the user discards it, since only the user can judge what it held.*

---

#### F-SES-005 Persistence failure

`unwanted behaviour`

If browser storage refuses to persist a change, then the software shall keep the model in memory, state that changes are not being stored, and warn before the page is left while unsaved changes exist.

> *A browser can refuse a write when storage is full, in a private window, or with storage disabled, and the software must go on working. The statement tells the user to save to a file. The warning on leaving is kept for this case alone, since while browser storage holds the work a warning at every leave would be one the user learns to dismiss.*

---

#### F-SES-006 Storage nearly full

`state driven`

While browser storage stands past eight tenths of its quota, the software shall state that browser storage is nearly full.

> *A write refused for want of space is the failure F-SES-005 handles, and the warning before it lets the user save to a file first. Eight tenths leaves room to save before a write is refused.*

---

#### F-SES-007 Unconfirmed edit on leaving

`unwanted behaviour`

If the page is about to be left while a mode holds work not yet applied, an edit, picks for a relationship or an import, or a diagram, then the software shall warn before the page is left.

> *A draft lives in the form until the user confirms it, so it is the one thing browser storage does not hold. A reload or a closed tab would lose it silently, and the browser's own leave prompt is the only warning that can reach the user then.*

### 4.3 Workspace

---

#### F-WSP-001 Model tree

`ubiquitous`

The software shall present the model as a tree in the navigator pane.

> *A tree is how the user navigates and selects. Everything else in the interface acts on what is selected there, so the model needs one visible structure to select from. The tree presents the user's filing of the model (F-WSP-004), not its structure.*

---

#### F-WSP-002 Entity attributes

`event driven`

When an entity is selected, the software shall present its attributes in the editor pane.

> *The attributes are the content of an entity. Presenting them on selection is what makes the tree a way into the model rather than a list of names.*

---

#### F-WSP-003 Entity relationships

`event driven`

When an entity is selected, the software shall present its relationships in the relationship pane.

> *The relationships are what distinguish a model from a set of documents. Showing them beside the attributes keeps the connections visible while the entity is worked on.*

---

#### F-WSP-004 Free filing

`ubiquitous`

The software shall permit an entity to be filed at any position in the navigator tree, regardless of its type and relationships.

> *The tree is the user's filing of the model, not its structure. The metamodel governs which entities exist and how they may relate. Where they are placed is organisation, and two users may file the same model differently, one by machine structure and one by legislation. Any placement rule derived from the metamodel would forbid one of them.*

---

#### F-WSP-005 Neutral filing

`ubiquitous`

The software shall not create, modify, or require relationships based on an entity's position in the tree.

> *Relationships are engineering judgments, made deliberately in the relationship pane. Inferring them from placement would manufacture judgments nobody made, and requiring them for placement would turn filing into modelling. Placement carries no meaning, and the relationships carry all of it.*

---

#### F-WSP-006 Folder creation

`ubiquitous`

The software shall permit the creation of folders at any position in the navigator tree.

> *Folders are filing, not model content. They hold entities and other folders, carry a name and nothing else, and appear in no view or export. They give a user structure the metamodel does not impose, a zone, a workstream, a supplier, without adding anything to the model.*

---

#### F-WSP-007 Folder deletion

`event driven`

When a folder is deleted, the software shall delete every folder and entity filed in it, at any depth.

> *A folder holds what the user filed in it and nothing lands there otherwise, so deleting the folder is deleting its content. Each entity in it is deleted as any entity is, its relationships severed and what it owns through composition taken with it wherever that is filed, and the confirmation lists all of it first. Between entities, filing carries no ownership, and what is merely filed beneath a deleted entity moves up a level.*

---

#### F-WSP-008 Tree filter

`event driven`

When the user types in the navigator's filter, the software shall show only the rows whose identifier or label holds the text, with every row above them, and shall show every row again when the filter is cleared.

> *A model of a few hundred entities is found by typing, not by scrolling. The rows above a match stay so the user sees where it is filed, and clearing the filter returns the tree as it was, with nothing selected or expanded on the user's behalf.*

---

#### F-WSP-009 Sibling order

`ubiquitous`

The software shall keep the order of the things filed in one place as the user set it, and shall let the user move a thing up or down among its siblings.

> *Filing carries no meaning, but order carries the user's reading of their own work, a list of hazards in the order they were found or the requirements in the order of a standard. The order is the user's and the software never sorts it for them.*

---

#### F-WSP-010 Cut and paste

`event driven`

When the user pastes a cut row, the software shall file the row under the selected row as a drop would, and forget the cut.

> *Filing by drag and by the Alt arrows exists, and a cut and a paste are the same move by keyboard and menu, which any tree is expected to offer. The checks and the undo are those of filing, so nothing new can go wrong, and the cut row stays where it is until the paste, since a cut that removed it would be a delete.*

---

#### F-WSP-011 Copy and paste

`event driven`

When the user pastes copied rows, the software shall create a copy of each inside the selected row, a folder with its contents and an entity alone, each copy with a new identifier, every attribute as stored, and the relationships between the copied rows and no other.

> *A hazard, a scenario or a requirement is written once and repeated with small changes, and a copy saves the retyping. The relationships are left out because a copy is a new thing that relates to nothing yet, and relating it is the user's work to do. The identifiers are new because an identifier names one entity.*

---

#### F-WSP-012 Selecting many

`ubiquitous`

The software shall let the user select several rows of the tree, and an action on the selection shall act on every selected row where the action admits several, and be disabled otherwise.

> *A model is worked on in sets, the requirements of an act, the hazards of a zone, and a tree that selects one row at a time makes every set a loop. Selecting many is what every tree offers, and the actions that already exist, edit, delete, cut and copy, gain their meaning over a set with no new button. An action that creates or relates needs one row and says so rather than guessing.*

### 4.4 Model

---

#### F-MOD-001 Entity creation

`ubiquitous`

The software shall only permit the creation of entity types defined by the metamodel in `specs/metamodel.md`.

> *The metamodel encodes the domain. Allowing an entity type it does not define would let a model express something the domain does not have. The referenced diagram is the authoritative definition, transcribed by the implementation.*

---

#### F-MOD-002 Relationship creation

`ubiquitous`

The software shall only permit the creation of relationships defined by the metamodel in `specs/metamodel.md`.

> *A relationship not present in the metamodel has no meaning in the domain. Enforcing this on creation is what makes a model structurally sound by construction rather than by review. The referenced diagram is the authoritative definition, transcribed by the implementation.*

---

#### F-MOD-003 Attribute definition

`ubiquitous`

The software shall only present and edit the attributes defined for the entity's type in `specs/attributes.md`.

> *The attribute definitions encode what each entity type states about the domain. Presenting only defined attributes is what makes the editor render the model rather than a free-form form. Which attributes exist per type is defined in the referenced document, transcribed by the implementation.*

---

#### F-MOD-004 Edit confirmation

`ubiquitous`

The software shall not apply changes to an entity's attributes until the user confirms them.

> *An entity is read far more often than it is edited. Requiring confirmation means the model cannot be changed by a stray keystroke while reading.*

---

#### F-MOD-005 Entity deletion

`event driven`

When an entity is deleted, the software shall remove the relationships it takes part in.

> *A relationship cannot exist without both of its entities. Leaving one behind would produce a connection to nothing.*

---

#### F-MOD-006 Composition deletion

`event driven`

When an entity that owns entities through composition is deleted, the software shall delete the owned entities.

> *Composition is ownership. An owned entity is part of its owner, as an essential requirement is part of its legislation, and a part does not outlive its whole. Deleting the owner and keeping the parts would leave content whose source is gone. Relationships of other kinds do not cascade, and deleting their entities severs only the relationship.*

---

#### F-MOD-007 Cascade confirmation

`event driven`

When a deletion would cascade to owned entities, the software shall require confirmation stating the entities that will be deleted.

> *A cascading deletion is the most destructive action in the software, and its full extent is not visible from the entity being deleted. Stating what will go, before it goes, makes the consequence a decision rather than a surprise.*

---

#### F-MOD-008 Undo action

`event driven`

When undo is invoked, the software shall revert the most recent model change.

> *A modelling session is a stream of small changes, and any of them can be a mistake. Undo makes every change recoverable, including a cascading deletion. The confirmation warns before the loss, and undo forgives after it. A change is the same unit the software persists, a confirmed edit, a creation, or a deletion.*

---

#### F-MOD-009 Redo action

`event driven`

When redo is invoked, the software shall reapply the most recently undone model change.

> *Undo is exploratory, and stepping back to look is only safe if stepping forward again is possible. Redo makes undo itself mistake-proof.*

---

#### F-MOD-010 Library import

`event driven`

When the user imports picks from the library, the software shall copy the picked entities and folders into the project under the selected node, with their filing among themselves and the relationships among them.

> *A catalogue is a project file used as a source, and an import is a copy where the user stands, the rule New entity already follows. The picked entities keep their filing among themselves and the relationships among them, since an act owning its clauses is the catalogue's fact and the copies would not cascade without it. A relationship to anything not picked has no other end and stays behind. Nothing is recognised as already in the project, so picking the same act twice gives two, which is simpler to explain and to undo than a second identity beside the identifier. A folder travels so that a catalogue can hold a project structure, which is folders alone.*

---

#### F-MOD-011 Record of related measures

`complex`

When a scenario's residual risk estimation or a hazard's elimination is saved, the software shall record the protective measures related to the entity at that time and what each of them held, and while a recorded measure is since unlinked, deleted or changed, or a measure is related that the record does not name, shall flag the entity with one message per such measure and offer to review each.

> *A rating is a judgement about the measures in place, and the software cannot know whether a changed set of measures, or a measure whose text changed, changes the judgement. It keeps the ground the judgement was made on and points at it, in the entity, in the tab the judgement stands on, and in Messages, without deciding. A measure is told changed by a digest of its attributes taken with the record, and a project from before digests were taken is read on opening as reviewed with its measures as they stand, the only reading there is. Reviewing is a decision of the user's, made per measure by marking its message reviewed, which writes that one measure into or out of the record, or for all at once by saving the judgement again with its value changed, and it is a change in the model that undo takes back.*

---

#### F-MOD-012 Bulk edit

`event driven`

When the user saves a bulk edit of the selected entities, which are of one type, the software shall apply the filled attributes to every one of them, leave the other attributes as they stand, and record the change as one step.

> *Many entities share a value that is set once per project, such as which essential requirements apply, and setting it one entity at a time is the slowest thing the software asks of a user. One form applied to many is the general mechanism, so no attribute needs a function of its own. The selection is the scope, so the entities need not be filed together, and one step keeps undo honest.*

### 4.5 Views

---

#### F-VIE-001 Model views

`ubiquitous`

The software shall generate exportable views of the model.

> *Views are the output of the modelling work, artefacts such as a hazard list or a requirement specification, generated from the model rather than authored beside it. Which views exist and what each contains is specified as the views are built. This requirement states the capability they decompose from.*

---

#### F-VIE-002 Messages

`ubiquitous`

The software shall list every measure a record names that is since unlinked, deleted or changed, and every measure related since that the record does not name, one message each with the entity it concerns, open the entity and the measure from the list, and count the messages in the status bar.

> *A record is the ground a judgement was made on, the measures a residual risk was rated against or a hazard's elimination was decided against. When one of them is since unlinked, deleted or changed, or one is newly related, the judgement stands on changed ground and the entity wants revisiting, one measure at a time, since a reviewer who has looked at one should be able to say so without passing the others. The list is derived from the model wherever it is shown and never stored, so it is always current, and it says what the software knows without judging, which measure and what happened.*

---

#### F-VIE-003 Risk assessment

`ubiquitous`

The software shall provide the risk assessment as a view of the model.

> *The risk assessment is the document the Machinery Regulation asks the manufacturer to hold, and it is the first thing a reader outside the tool wants from a model. What the view holds is decided in the decision log and changes as the view is used.*

---

#### F-VIE-004 Safety function specification

`ubiquitous`

The software shall provide the safety function specification as a view of the model.

> *A safety function is specified for someone who builds it, often outside the organisation that wrote it. What the view holds is decided in the decision log and changes as the view is used.*

---

#### F-VIE-005 Project model workbook

`ubiquitous`

The software shall provide the project model workbook as a view of the model.

> *The model belongs to the user, and a workbook with a tab per entity type is the whole of it in the form every reader opens, to filter, to compare or to carry into another tool. What each tab holds is decided in the decision log and changes as the view is used.*

### 4.6 Persistence

---

#### F-PER-001 Project persistence

`ubiquitous`

The software shall persist a project as a single local file conforming to `specs/schema.json`.

> *A project holds the user's model of one product's conformity, the entities and their relationships, following the metamodel. Saved as a single local file the user owns and controls, a project is portable, inspectable, and reloadable without any server or account. The schema is the authoritative definition of a valid project file.*

---

#### F-PER-002 Library persistence

`ubiquitous`

The software shall read a library as a project file, valid against `specs/schema.json`.

> *A library is a project file used as a source, so one schema, one loader and one migration serve both. The catalogues the software ships are libraries written as projects, and a library of the user's own, when that function comes, is built in the tool as a project is. What an import carries across is F-MOD-010.*

---

#### F-PER-003 Schema version

`event driven`

When the software writes a project file, the software shall record the current schema version.

> *The version identifies which data model the file conforms to. Without it, the structure of a file can only be guessed at, and the software cannot know whether it is reading something it understands. Files are always written in the current version, so a model is migrated forward once rather than carried indefinitely.*

---

#### F-PER-004 Version migration

`event driven`

When the software opens a project file written by an earlier schema version, the software shall migrate it to the current schema version.

> *A project holds conformity documentation that may be needed for as long as the product is on the market. A change to the data model cannot leave the user unable to open their own work.*

---

#### F-PER-005 Unsupported version

`unwanted behaviour`

If a project file records a schema version later than the software supports, then the software shall not open it, and shall state that the file was written by a newer version.

> *A later version may hold data the software cannot represent. Opening the file would discard what it does not recognise, and saving would make that loss permanent. Refusing is the only response that does not risk the user's work.*

---

#### F-PER-006 Invalid file

`unwanted behaviour`

If a project file is not valid against the schema of the version it records, then the software shall not open it, and shall state that the file is invalid.

> *A file is valid when it conforms to the schema of its recorded version and satisfies the constraints the schema cannot express, which are unique identifiers, resolving references, no cycles in ownership or filing, and filing no deeper than 1,000 levels. A thousand levels is far beyond any product and well within what a browser can walk. Validity is judged against the file's own version, not the current one, so an older file is not invalid merely for being older. It is validated as its producer wrote it, then migrated (F-PER-004). A file that fails cannot be trusted to mean what it appears to mean, since opening it would load a structure the software cannot reason about, and saving would overwrite the original with a guess. Refusing, and saying why, leaves the user's file intact for inspection or recovery. On opening, the checks run in order. A version newer than supported is refused (F-PER-005), a file invalid against its recorded schema is refused (F-PER-006), and an older version is migrated (F-PER-004).*

---

#### F-PER-007 Migration preservation

`event driven`

When the software migrates a file, the software shall carry all content of the source file into the migrated file, preserved as written.

> *Migration changes form, never meaning. Content that has no place in the current schema is preserved as legacy rather than dropped, and is never split across or mapped into attributes that would give it a meaning its author did not state. Re-judging preserved content is the user's work, and the migration notice (F-PER-009) makes it visible. Within a known version, unrecognised structure cannot occur, because strict validation (F-PER-006) and the version increment rule (F-PER-008) guarantee that anything the software does not know announces itself as newer. Attribute content within a version is covered by F-PER-010.*

---

#### F-PER-008 Version increment

`ubiquitous`

The schema version shall be incremented with any change to the structure of the files the software writes.

> *Under strict validation, older software refuses any structure it does not know. Incrementing on every structural change makes it refuse such files as newer (F-PER-005) rather than misreporting them as invalid (F-PER-006). The version is a statement about the file's producer, not only about compatibility. Increments are free, and a wrong error message is not. Attribute content is validated loosely within a version (F-PER-010), so its definitions iterate without an increment, and the version speaks for structure alone.*

---

#### F-PER-009 Migration notice

`event driven`

When opening a file requires a migration that preserves content as legacy or leaves content unplaced, the software shall state what was preserved and what needs the user's attention.

> *Mechanical migrations change form and pass silently. A migration that retires a method or cannot relocate content mechanically changes what the file means to its reader, and stating it makes the change a known fact rather than a discovery. Content is never converted into new meaning. It is preserved as written, and re-judging it is the user's work.*

---

#### F-PER-010 Attribute preservation

`ubiquitous`

The software shall preserve attribute content it does not present, unchanged, when a file is opened and saved, and shall state on opening that it does so.

> *Attributes are validated loosely within a schema version, and their definitions iterate without a version change. A key written under one revision of the definitions may not be presented by another, and preserving it keeps the user's content intact until a definition presents it again or a migration places it. Unpresented content is carried, never dropped.*

---

#### F-PER-011 Project templates

`event driven`

When the user chooses a project template, the software shall fetch it from the host, sending no user data, and shall open it as it opens a project file, subject to the same checks.

> *A template is a project file the maintainer wrote and published beside the software, so fetching it is what fetching the software already is, a request to the host carrying nothing of the user's, and it needs no consent. It can be as stale or as malformed as any other file, so it passes the same gate of version, validity and migration, and can never bypass what a file cannot. The list of templates is fetched the same way, when the user opens the choice. The function is not built yet. When it is, the page's policy must allow connections to the software's own origin, since today it allows none.*

---

#### F-PER-012 Import from library

`ubiquitous`

The software shall ship a library with it, and shall offer each root folder of the library as a catalogue to import from, the picks of all catalogues importing together.

> *The library is what makes a new project start from something, the legislation, a project structure, the phases of a machine's life. It ships as a module because the software fetches nothing (N-OPS-002), and it is one project file so that one schema and one loader serve it (F-PER-002). What an import copies is F-MOD-010.*

---

#### F-PER-013 Import from project

`event driven`

When the user imports from a project, the software shall read the project's file through the checks a project file passes and shall offer the project in the library as its one catalogue, keeping nothing of it once the library closes.

> *A user who enters a standard with its requirements wants it in the next project, and F-PER-002 said a library of the user's own is built as a project is, when that function comes. The file passes the same gates as a file that opens as the project, version, validity and migration, so it can never bypass what a file cannot. The project lives in memory for the library alone, since a file on disk costs one dialog to pick again, since what the software keeps it states (N-SEC-005), and since a kept copy goes stale. Two projects open at once would double the workspace, the history and the storage for what is a copy across, which is an import (F-MOD-010).*

### 4.7 Drawings

---

#### F-DRW-001 Drawing check

`ubiquitous`

The software shall accept as a drawing only an SVG document within the drawing size limit that holds only the elements and attributes the drawing editor writes and no reference that would load a resource from outside the document, and shall state why when it refuses one.

> *A drawing comes back from the drawing editor, or is already in a project file, and either way it is the first attribute whose content is not typed text. Refusing rather than repairing keeps a drawing exactly what its author made. Accepting only what the editor writes refuses a script, a handler, an embedded document or a form without naming each, since a pattern not yet known cannot pass by being unknown, and the reference check covers what the editor does write, links and image addresses. A link to a page passes, since an image follows no link. The same check guards a drawing in a file before it is shown (N-SEC-003). The size limit keeps a project of dozens of drawings within what a browser keeps for an origin (F-SES-002), and a drawing declaring entities or more than 16,384 units a side is refused, the first because entities expand without bound, the second because a browser cannot rasterise it.*

---

#### F-DRW-002 Drawing storage

`ubiquitous`

The software shall store a drawing as the drawing editor returned it, unchanged.

> *The drawing editor returns the SVG with its own model inside. Stored unchanged, the drawing opens in the editor again with nothing lost, which is what makes it a drawing rather than a picture. The browser's own save of the image gives the same file to anyone who wants it outside the software.*

---

#### F-DRW-003 External drawing editor

`complex`

While the user's consent stands, when the user creates or edits a drawing, the software shall open the drawing editor at the origin the software designates, handing it the drawing being edited and nothing else, and shall take back what the editor returns as the drawing provided it passes the drawing check and carries the editor's own model.

> *This function fetches and hands data over, so it states what and where. It hands the drawing being edited, nothing else, to one designated origin, draw.io's embed at the time of writing, in a frame that permits scripts and the editor's own origin and nothing else. Viewing a drawing never loads the editor, only a creation or an edit the user asks for does, and only after consent (N-PRV-005). The editor is the only way a drawing enters, and nothing is imported from a file, so every drawing in a project is one the editor made and can open again. What comes back is a drawing from outside, checked as one (F-DRW-001) and kept as returned (F-DRW-002). One without its model is refused, since it could not be edited again, and one with more than one page, since the picture shows one. A refusal on return leaves the editor open with the reason stated, so the user can amend the drawing rather than lose it. What is taken back enters the entity's unsaved edit like any changed attribute, committed by its save, discarded by cancel, and guarded by the edit guard (F-MOD-004). The editor's own save is its apply, and neither saves the entity.*

## 5. Non-functional

### 5.1 Operation

---

#### N-OPS-001 No user account

`ubiquitous`

The software shall not require an account or a sign-in.

> *The software stores nothing remotely and identifies no one, so there is nothing to sign in to. The user opens it and works.*

---

#### N-OPS-002 Self-contained

`ubiquitous`

The software shall load all of its resources on initial load, and shall fetch nothing further during use, except for a function the user invokes that states what it fetches and from where.

> *Once loaded, the software runs from what the browser already holds, so work continues uninterrupted if the connection drops. A function that fetches is the exception, never the rule. It fetches only when the user invokes it, it says what it fetches and from where, and it fails plainly when the fetch fails (N-OPS-003). Which functions fetch, and what each may fetch, is stated with the function (F-DRW-003, F-PER-011). A file of the software's own opened from the host at the user's request, such as the metamodel image or a licence text, is not a fetch from outside and needs no statement.*

---

#### N-OPS-003 Fetch failure

`unwanted behaviour`

If a fetch a function makes does not succeed within its period, then the software shall state that the function is unavailable and shall leave the model unchanged.

> *Offline, blocked, or the resource gone, the software says so and the user loses nothing. An editor that never signals readiness is handed no drawing, and a template that never arrives replaces no project.*

### 5.2 Privacy

---

#### N-PRV-001 Local processing

`ubiquitous`

The software shall perform all processing on the user's device.

> *All computation happens in the browser, on the user's own device. Nothing is sent away to be processed, so the software needs no server and the data being worked on stays where it already is.*

---

#### N-PRV-002 No data transmission

`ubiquitous`

The software shall not transmit user data to any external service, except what the user consents to hand to a named service for a function they invoke.

> *The confidential data a user enters, their model and its content, stays on their device and is never sent anywhere. Fetching the software itself is an ordinary web request to the host, and the user's data is not part of it. The exception is the user's own act, with the service and the data named before it and bounded to what the function states (N-PRV-005 to N-PRV-007).*

---

#### N-PRV-003 No user tracking

`ubiquitous`

The software shall not track, profile, or collect analytics on the user.

> *The software records nothing about who uses it or how. This is a property of the software itself, separate from the ordinary request logs any web host keeps when serving a page.*

---

#### N-PRV-004 On-device storage

`ubiquitous`

The software shall store all user data on the user's own device.

> *The user's data lives only on their own device, whether held in the browser between sessions or saved as a file. It is never stored remotely, in an account, or on a server.*

---

#### N-PRV-005 Consent to hand over data

`event driven`

When the user invokes a function that hands data to an external service, the software shall obtain the user's consent first, stating the service's origin and the data handed over, unless the user has chosen during the browser session not to be asked again.

> *The choice is the user's to make, with the facts in front of them, which origin and what it receives. Asking on every invocation keeps the choice deliberate, and the session box lets a user who invokes the function all afternoon make it once, with the text in front of them. The statement is kept to the two facts so it is read rather than dismissed, and the control that invokes the function names the service, so the consent confirms what the user already saw.*

---

#### N-PRV-006 Consent scope

`ubiquitous`

The software shall keep a user's choice not to be asked again in session storage only, never in a project file, and shall offer a way to withdraw it.

> *Consent belongs to a person at a browser for a sitting, not to a project. A file that carried it would enable the function on every device it reached, and a choice that outlived the tab would be one the user could not remember making.*

---

#### N-PRV-007 Data minimisation

`state driven`

While an external service is in use, the software shall hand it the data the function states and nothing else.

> *The project, the other attributes and the device's storage stay out of reach even if the service is not what it claims to be.*

### 5.3 Security

---

#### N-SEC-001 Safe parsing

`ubiquitous`

The software shall not execute code contained in imported data.

> *A project file comes from wherever the user obtained it and cannot be assumed safe. It is parsed as data, never evaluated as code, so a crafted file cannot cause the software to run instructions on the user's device.*

---

#### N-SEC-002 Safe rendering

`ubiquitous`

The software shall render user-provided content as text, not as markup, drawings excepted.

> *Names, values, and descriptions a user enters are shown throughout the interface. They are rendered as text, never interpreted as markup, so content such as a tag or script in an entity name cannot alter or execute within the interface. A drawing is markup by nature and is shown as an image (N-SEC-003), which grants it the same, no script, no document, and no network.*

---

#### N-SEC-003 Drawing rendering

`ubiquitous`

The software shall render a drawing as an image that can neither execute code nor load a resource.

> *A drawing is markup by nature, so the text rule cannot apply to it. Shown as an image, the browser grants it no script, no document and no network, the same guarantee text has. A drawing that fails the drawing check (F-DRW-001) is not shown and is preserved unchanged. The reason stands where the drawing would, so a user opening someone else's file learns why the drawing is absent rather than meeting a blank.*

---

#### N-SEC-004 External application isolation

`optional feature`

Where the software hosts an external application in its page, it shall host it in a sandboxed frame on an origin other than its own, permitting only what the application's protocol requires, sending it no referrer, and shall accept messages only from that frame and origin, as data.

> *The frame cannot reach the software's storage, and cannot navigate the page, open windows or submit forms unless its protocol needs one of these. Each permission granted is recorded with the function that grants it. The origin rule is what makes the sandbox hold, since on the software's own origin the same permissions would let the application read the project. Scripts and the application's own origin are the expected minimum, and what draw.io's embed needs at the time of writing.*

---

#### N-SEC-005 No hidden content

`ubiquitous`

The software shall write no project file holding attribute content that the choices in force do not present, and shall state on opening any content it keeps without presenting it.

> *A file holds nothing its author cannot see in the software. A project cleared to serve as a template, or handed to someone else, must not carry what was written under a choice since changed, since a reader of the file would find it where the author could not. A change of the risk estimation method clears every rating made under the old one, and a change of a safety function's standard clears the old level, each after a warning. A file that arrives holding such content is cleared on opening after the same warning, and so are entities imported from a library. Content the software does not know is kept (F-PER-010), because deleting it would destroy what a newer revision wrote, and it is stated on opening so nothing in the file is unknown to its owner.*

---

#### N-SEC-006 Content security policy

`ubiquitous`

The software shall declare on its page, before anything loads, a content security policy that permits scripts, styles, and fonts from its own origin only, images from its own origin and from data, frames from the drawing editor's origin only, and no connection, object, base, or form.

> *A policy the browser enforces is a guarantee the code alone cannot give. A mistaken change, or a drawing the check missed, cannot reach out, run inline code, or submit anything. The single frame origin states, where the browser reads it, the one exception the software makes. The theme script is a file rather than inline so the policy can hold.*

---

#### N-SEC-007 Framing

`ubiquitous`

The software shall not be presentable in a frame on another origin.

> *A page framed by another site can be laid over and clicked through, or shown as if it were the other site's. A policy declared on the page cannot forbid it, only a response header from the host can. A headers file beside the page does that on the current host and is ignored on any other, so the folder still runs anywhere.*

---

#### N-SEC-008 Hyperlink presentation

`ubiquitous`

The software shall present a hyperlink attribute as a link only when its value is an http or https address, and shall open it in a new browsing context without an opener.

> *A value in a file can be any text, and a scheme that runs code must never become something the user can click. Anything that is not a web address is shown as the text it is. Opening without an opener keeps the destination from reaching back to the page.*

---

#### N-SEC-009 Failure on opening

`unwanted behaviour`

If opening a project file fails for a reason the checks do not name, then the software shall state that the file could not be opened and shall leave the open project unchanged.

> *The checks name what they know. A file can still exhaust the browser by its size, and an error that escapes the checks must end where a refusal does, in a statement and an unchanged project, rather than in a silent stop.*

---

#### N-SEC-010 No input from the address

`ubiquitous`

The software shall read no input from the address it is opened at.

> *A link is the one input another site can hand the software without the user's act. Reading nothing from the address means no query or fragment can select, open, fill, or trigger anything, and there is nothing to reflect into the page.*

---

#### N-SEC-011 Safe export

`ubiquitous`

The software shall write every file it exports so that no content from the model is taken as a formula, as markup or as a link by the application that opens the file.

> *An exported file is opened in a spreadsheet or a document viewer the software does not control, and a value can come from a file someone else wrote. Written as text, a value cannot run as a formula, draw an image from an outside address, or become a link the reader did not make. A diagram saved beside a document is the drawing the drawing check accepted.*

### 5.4 Accessibility

---

#### N-ACC-001 Standard conformance

`ubiquitous`

The software shall meet WCAG 2.2 Level AA [4].

> *AA is the accessibility baseline for professional software. It is also what keeps the interface sound while minimal. A single accent on a monochrome ground works because it clears the contrast requirements, not because it is decorated.*

---

#### N-ACC-002 Colour independence

`ubiquitous`

The software shall distinguish entity types by shape, not by colour alone.

> *Roughly one in twelve men has a red-green colour vision deficiency. A shape is legible under every colour vision, and a hue is not. Colour is at most a speed aid, never the sole carrier of meaning.*

---

#### N-ACC-003 Keyboard operability

`ubiquitous`

The software shall be fully operable by keyboard.

> *A modelling software is navigated constantly, through the tree, the entities, and their attributes. Full keyboard operability serves both accessibility and speed. It is required for users who cannot use a pointer, and it is faster for those building a large model.*

---

#### N-ACC-004 Tree selection pattern

`ubiquitous`

The navigator's tree shall follow the ARIA tree view pattern for focus, selection and their keys [5].

> *A tree that selects several rows has a known set of keys, and a user who knows them from any other tree expects them here. Of the pattern's two models the tree follows the second, where an arrow key moves the selection and a modifier keeps it, which every desktop tree uses and the tree had already. Following it in full gives the keyboard every selection a pointer can make, as N-ACC-003 requires. One key the pattern lacks, selecting a row with everything under it, is the software's own and `specs/shortcuts.md` says so.*

### 5.5 Compatibility

---

#### N-CMP-001 Desktop viewport

`ubiquitous`

The software shall be operable on desktop-sized viewports.

> *The software presents a multi-pane interface that requires the screen space of a desktop-sized viewport. The exact minimum is set during implementation, once the layout's real constraints are known. The minimum is the sum of the panes' floors, each set from what the pane's controls need.*

---

#### N-CMP-002 Browser support

`ubiquitous`

The software shall be compatible with evergreen major web browsers.

> *Major web browsers, such as Chrome, Edge, Firefox, and Safari, update themselves to the current version. The software targets these current versions and does not support legacy or end-of-life browsers.*

## 6. References

| No. | Reference | Link |
|---|---|---|
| [1] | INCOSE Guide to Writing Requirements V4 – Summary Sheet | https://www.incose.org/wp-content/uploads/legacy/working-groups/requirements-wg/guidetowritingrequirements/incose_rwg_gtwr_v4_summary_sheet.pdf |
| [2] | Easy Approach to Requirements Syntax (EARS) | https://alistairmavin.com/ears/ |
| [3] | SEBoK System Requirements Definition | https://sebokwiki.org/wiki/System_Requirements_Definition |
| [4] | Web Content Accessibility Guidelines (WCAG) 2.2 | https://www.w3.org/TR/WCAG22/ |
| [5] | ARIA Authoring Practices Guide, Tree View pattern | https://www.w3.org/WAI/ARIA/apg/patterns/treeview/ |