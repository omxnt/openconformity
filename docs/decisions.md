# Decisions

This document records the decisions made for the project, what was chosen and why. The conventions define how an entry is written and identified, the decisions carry the reasoning behind each choice, and the undecided questions are those still open. A decision that changes is not edited but superseded by a new entry.

## 1. Conventions

### 1.1 Precedence

The requirements and the metamodel govern. This log records the reasoning behind what was chosen and never overrides them. Where an entry disagrees with a requirement or the metamodel, the entry is out of date.

### 1.2 Identifier

Each entry shall have a unique identifier, `D-NNN` for a decision and `U-NNN` for an undecided question. Entries are ordered by number, grouped loosely by theme. Identifiers are append-only, an entry is never renumbered, and a decision that changes is superseded by a new entry rather than edited. A question that is settled is removed, and its outcome recorded as a decision.

### 1.3 Tags

Each entry carries one or more tags from the table below.

| Tag | Description |
|---|---|
| `legal` | Licensing, liability, and the legislative scope the project operates within. |
| `product` | What the tool is and does: its purpose, features, and audience. |
| `architecture` | How the software is built: stack, dependencies, structure, and hosting. |
| `repository` | How the project is developed and maintained: platform, workflow, and tooling. |
| `documentation` | How the project is documented: which documents exist and how they are written. |
| `graphical` | The visual identity and interface profile: typefaces, colour, and marks. |

### 1.4 Content

An entry states what was decided and why. It does not repeat requirement text: where a decision resulted in a requirement, the entry gives the reasoning and refers to the requirement by its identifier.

### 1.5 Supersession

A decision that changes is not edited. A new entry is added that states the updated decision in full, and the entry it replaces is left unchanged except for a `superseded by D-NNN` tag naming the entry that replaces it. A decision that changes part of an earlier one and leaves the rest standing ends its rationale with `Amends D-NNN`, and the earlier entry is left unchanged.

### 1.6 Template

Each entry shall be written using the template below.

```markdown
### D-NNN Decision title

`YYYY-MM-DD` `tag`

The decision, stated plainly.

> *The rationale.*
```

## 2. Decisions

### D-001 EUPL-1.2 licence

`2026-07-14` `legal`

The project is licensed under the European Union Public Licence 1.2, covering source, documents, and diagrams alike.

> *Copyleft keeps derivatives open, and one licence covers code, prose, and diagrams. The EUPL is drafted in EU legal terms, so its disclaimers hold in the author's jurisdiction, and its compatibility clause permits combining with permissive and copyleft code. Chosen over MIT, which the repository used while private; no MIT-licensed copies were distributed.*

---

### D-002 Non-commercial

`2026-07-14` `legal`

No sales, no donations, no sponsorship, no paid support.

> *Partly principle, partly legal position: the Product Liability Directive (EU) 2024/2853 and the Cyber Resilience Act both exempt open-source software developed outside a commercial activity. Any revenue stream moves the project into scope of both. A future funding proposal requires this entry to be revisited first.*

---

### D-004 Artefacts not assertions

`2026-07-14` `product`

The tool never states a conclusion about the safety or conformity of the product. It does not generate the technical file, the EU Declaration of Conformity, or any report claiming compliance.

> *Responsibility for CE marking rests with the manufacturer and cannot be delegated to a tool. A tool that appears to judge conformity invites exactly that delegation. A permanent design principle, not a missing feature.*

---

### D-005 Machinery scope

`2026-07-14` `product`

Primary scope is CE marking of machinery under the Machinery Regulation (EU) 2023/1230. Legislation commonly applied alongside it, such as LVD, EMC, RoHS, CPR, and PED, is secondary scope. Other product types and national legislation are out of scope.

> *The metamodel encodes domain knowledge, and domain knowledge is specific. A tool covering all product legislation encodes none of it well.*

---

### D-006 Hardcoded metamodel

`2026-07-14` `product`

The metamodel is built into the tool and versioned with it. Users cannot extend or modify it.

> *The value is a metamodel correct for the domain, not generic modeling capability. A user-extensible metamodel makes every model different and traceability between them meaningless. Generic modeling tools already exist.*

---

### D-008 Direct entry to the tool

`2026-07-15` `product`

Opening the site places the user in the workspace. No homepage, wizard, or project setup in front of the tool. Information about the project is reachable from within it.

> *The tool is the product; the story about the tool is not. Modeled on draw.io. The current landing page is interim and is demoted or removed when the tool ships.*

---

### D-009 Neighborhood graph view

`2026-07-15` `product`

The relationship pane's graph shows the selected entity and its directly related entities. Visualization of the whole model is a non-goal.

> *A neighborhood is a hub-and-spokes layout: deterministic, implementable in a few hundred lines of vanilla JavaScript. General graph layout is not, and would require a dependency. The neighborhood is also the more useful view, since it is how the user walks the model.*

---

### D-010 Vanilla web stack

`2026-07-15` `architecture`

No framework, no build step, no package manager, no backend, no accounts. Deployed as static files.

> *Longevity, since there are no dependencies to rot. Security, since there is no supply chain. Privacy, since there is no server. Simplicity, since a solo maintainer new to software development can hold the whole thing in their head. The cost is writing what a framework would provide.*

---

### D-012 Single local file

`2026-07-15` `architecture`

A project is saved as a single local file, owned and controlled by the user. It can be moved, backed up, or deleted at the user's sole discretion.

> *The user owns their data outright: it lives as one file on their disk, not in an account or a database. A single file is portable and needs no export step.*

---

### D-013 Vendor the artifact

`2026-07-15` `architecture`

Third-party material is copied into the repository as files, with its licence and an origin record beside it. Package managers are not used.

> *A package manager pulls a dependency and everything it carries, and re-resolves it over time. Copying the artifact itself — the woff2 files, with their licence and origin beside them — takes exactly what is needed, nothing else, and never changes unless the maintainer changes it. This follows from the no-build, no-supply-chain stance of D-010.*

---

### D-014 User-provided standards

`2026-07-16` `architecture`

The tool does not ship the content of harmonized standards. The user builds a library of the standards they have purchased, held as a local file, and imports from it into projects.

> *Follows from D-003. Reuse between projects is essential, since a manufacturer applies the same standards to every machine, but the reusable artifact contains standard content and therefore cannot come from the tool. The tool provides no redistribution mechanism: no sharing, no community index, no import from URL.*

---

### D-015 Copy on import

`2026-07-16` `architecture`

Content imported from a library is copied into the project. The project does not reference the library.

> *A technical file is a snapshot of the standards assessed against, at the time of assessment. A closed project must not change because a library was updated later. Rejected: referenced libraries with version tracking, which solve duplicate imports and propagate updates, neither of which the domain wants.*

---

### D-016 Reuse without relationships

`2026-07-16` `architecture`

Entities copied between projects arrive without their relationships. The user re-establishes them in the context of the new product.

> *Relationships are engineering judgments about a specific product. Carrying them over invites unexamined reuse of a judgment that may not hold. Exception: relationships internal to an imported unit travel with it. The mappings printed in a standard's Annex ZA are facts, identical in every project, not judgments.*

---

### D-017 Development server

`2026-07-15` `architecture`

Development uses `python3 -m http.server`, not the VS Code Live Server extension.

> *Live Server injects a reload script into every file it serves. This is invisible in HTML but breaks SVG: the injected markup follows the closing tag and makes the file invalid XML.*

---

### D-018 Branch model

`2026-07-15` `repository`

`develop` and `main` carry identical content. `main` is a release snapshot of `develop`, produced by merging. The branches never diverge in content.

> *When the branches held different content — a landing page on `main`, absent from `develop` — merging `develop` into `main` propagated the absence and deleted the page. Keeping the branches identical, with `main` a straight snapshot of `develop`, removes that class of error.*

---

### D-019 Atomic commits

`2026-07-15` `repository`

One commit, one logical change, with the project working after each.

> *`git bisect` finds a breaking change by binary search over commits, and its precision equals commit size. Small, single-purpose commits make it possible to locate what broke; large mixed commits do not.*

---

### D-021 Throwaway prototypes

`2026-07-16` `repository`

The proof of concept is archived in `poc/`, frozen and unmaintained. The concept mockup in `app/` demonstrates layout with fixed content, and its logic is discarded when the specification drives the real implementation. Neither is a basis for the implementation.

> *Both proved the concept works and earned the project its design phase. But both were built through exploratory AI-assisted coding, and building on them would mean inheriting decisions nobody made.*

---

### D-025 Specs state what not how

`2026-07-17` `documentation`

A specification states what must be true of the tool, not how to implement it or how it should currently look. It fixes the values that matter and leaves everything derivable to the implementation.

> *A specification that dictates exact implementation forces endless redo: every build detail written as a requirement is a line that breaks the moment the build changes. The interface greys are not specified; they follow from the contrast requirements. The favicon's corner radius is not specified; it is a build choice. What is specified is what a rebuild must still honour.*

---

### D-026 No verdict colours

`2026-07-17` `product` `graphical`

No colour in the interface means pass or fail. Green and red as status are excluded.

> *D-004 expressed chromatically: the tool never states a conclusion about conformity, so its interface must not either. Green reads as conformant and red as failing, to precisely the audience the tool is built for.*

---

### D-030 Browser-based and server-less

`2026-07-21` `architecture`

Running in a web browser and consisting of static files with no server-side code are technical constraints, not operational qualities. Browser-based moved from the non-functional Operation group to C-TEC in spec.md, and a no-server-side-code constraint was added alongside it.

> *Browser-based is a property of what the software is built as, verified against the build rather than by using the running tool, which places it with the technical constraints as the root the stack, build, and dependency constraints follow from. No server-side code is the constraint that makes the privacy and operation qualities structurally guaranteed rather than promised: with nothing executing on the host, there is nowhere for user data to be received, processed, or stored remotely. Specified in spec.md C-TEC-006 and C-TEC-007.*

---

### D-031 Desktop only

`2026-07-21` `product`

The tool targets desktop-sized viewports and is not supported on mobile. Below the supported viewport the panes hold their floors and the page scrolls to reach the rest. Until 2026-11-01 a notice stood in for the layout instead, saying a desktop-sized screen is required.

> *The multi-pane interface, the navigator, editor, and relationship views side by side, needs the screen space of a desktop viewport to function. Optimising for touch and small screens is scope the project does not carry. The exact minimum viewport is set during implementation once the layout's real constraints are known. Specified in spec.md N-CMP-001; the small-viewport behaviour is a functional requirement, added when the functional requirements are written. The notice gave way once every floor was measured from what its pane holds, since holding the floors and scrolling keeps the interface usable in pieces where the notice shut the door, and a laptop a few pixels under the floor got a wall instead of a scrollbar. No other web application the user knew of has such a notice.*

---

### D-034 Separate deployments

`2026-07-23` `architecture`

The project site and the software are deployed separately, the site at openconformity.org and the software at app.openconformity.org. Each deployment is self-contained and carries its own copy of everything it serves.

> *The site is a first impression and will grow to hold documentation; the software is the tool a user bookmarks and returns to. Separating them lets each change without touching the other, and keeps material that is neither, such as the design sources and the throwaway experiments, out of both. Self-containment is what makes the software copyable: nothing reaches outside its own directory, so it runs from any address or from a local folder. The cost is that each deployment carries its own copy of the typefaces and marks. Specified in spec.md C-DEV-005.*

---

### D-036 Standards content

`2026-07-23` `legal`

The project does not reproduce copyrighted content from harmonized standards. The harmonized-standards lists published in the Official Journal of the European Union give standard references and titles, which are public and may be used. Anything beyond that is treated as protected unless established otherwise.

> *D-029 drew the boundary at what the OJEU publishes, which is a workable rule but not the actual constraint: the question is whether content is protected, and OJEU publication is only evidence of that. Stating the real constraint means a clear answer on a particular item, such as whether the Annex ZA correspondence tables attract protection, can relax what the project may use without rewriting the requirement. Until such an answer exists, everything beyond the OJEU lists is treated as protected. Supersedes D-029. Specified in spec.md C-PRJ-005.*

---

### D-039 British spelling

`2026-08-01` `documentation`

All project text uses British spelling. The earlier informal convention of writing "harmonized" with a z is reversed: the word is written "harmonised" everywhere. Quoted material keeps its source spelling.

> *One spelling convention with no exceptions is never relitigated. The European legal texts the project builds on use British spelling, so the project matches its source material.*

---

### D-041 Design system

`2026-08-06` `graphical`

The interface follows the IBM Carbon Design System, its colour tokens, spacing scale, type scale, component patterns, and icon set. Token values are copied into the CSS and the Carbon packages are not used. The identity is a symbol, a wordmark, and a favicon, rendered in black or white according to their background, with no accent colour.

> *The interface had been built decision by decision, and the result was flat and inconsistent in ways that were slow to fix one control at a time. A design system removes a class of decisions and gives a coherence that would otherwise be arrived at unevenly. Carbon is built for dense professional software, is open-licensed, can be self-hosted, and its typeface was already in use. Copying the tokens rather than the packages keeps the no-dependency stack intact. Supersedes D-028.*

---

### D-043 Colour by pillar

`2026-08-07` `graphical`

Entity type icons carry a colour by pillar, from Carbon's palette, with one value per theme. Shape remains the carrier of meaning, since each entity type has its own silhouette, and colour groups rather than identifies.

> *An earlier palette was built and removed because shape did not need it. What changed is the count: eighteen entity types are more than a tree can be scanned by shape alone, and four colours group them into areas of the work before any icon is read. The hues were chosen by searching every combination of three Carbon hues plus yellow across the usable steps, requiring three to one contrast against every row state and scoring by the smallest perceptual distance between any two pillars under normal vision and simulated protanopia, deuteranopia and tritanopia. Purple, magenta, teal and yellow won by a wide margin, with no pair falling below a distance of fifteen. Under protanopia the system context colour sits close to the neutral icon grey, which was accepted in exchange for keeping the pillars apart from each other. Nobody who cannot see the colour loses information, only the speed of finding a pillar. Supersedes D-027.*

---

### D-045 Requirement types

`2026-08-11` `product`

The metamodel distinguishes Essential Requirement, Harmonised Requirement, Other Requirement, and System Requirement, and a system requirement may derive from an essential requirement directly.

> *An essential requirement that applies because the machinery exists rather than because of a hazard, such as instructions or the marking plate, has no measure and no standard clause behind it. Deriving a system requirement straight from the essential requirement gives it a path into the model. Settles U-002.*

---

### D-046 Protective Measure term

`2026-08-11` `product`

The canonical term is Protective Measure (PRM), as the metamodel defines it.

> *ISO 12100 and the Machinery Regulation both use "protective measure", and the Regulation is law. Matching the legislation matters more than matching industry habit, and a reader who knows the term from the Regulation finds it where they expect. Supersedes D-007.*

---

### D-047 Requirements language

`2026-08-11` `documentation`

Requirements language is reserved for `requirements.md`. No other document uses "shall".

> *The exclusivity is what gives "shall" its force. If another document contained requirements, no reader could tell which sentences bind and which describe. Supersedes D-023 and D-024, which named documents that no longer exist.*

---

### D-048 Authority

`2026-08-11` `documentation`

`requirements.md` and `metamodel.md` govern. The schema transcribes the metamodel and is the form a file takes, not the definition of the model. This log records reasoning and overrides nothing.

> *An earlier entry made the schema authoritative over a design document that has since been removed. With the metamodel now stated as a diagram rather than described in prose, the metamodel is the definition and the schema follows it, so a disagreement between them is a defect in the schema. Supersedes D-032.*

---

### D-050 Document set

`2026-08-11` `documentation`

The document set is `about.md`, `requirements.md`, `metamodel.md`, `attributes.md`, and `decisions.md`, with `template.md` giving the form the prose documents follow. `metamodel.md` is a class diagram and does not follow the template.

> *Attributes are what an entity type carries, and the metamodel as a diagram has nowhere to state them, so they are a document of their own beside it. Supersedes D-042.*

---

### D-051 Append-only identifiers

`2026-08-11` `architecture`

An identifier number, once issued, is never reissued. The project file carries one counter per identifier kind, holding the next number to issue, and the generator reads the counter rather than deriving it from the numbers present in the file.

> *Settled with the first project file schema. A conformity record is referenced for as long as the product is on the market, and a number that returned on a different entity would make every earlier reference to it ambiguous. Deriving the next number from the highest present reissues the numbers of deleted entities, so the counters are persisted instead. The requirements keep their own identifiers by the same convention (requirements.md 1.4).*

---

### D-052 Version increments on any written change

`2026-08-11` `architecture`

The schema version is incremented on any change to what the software writes, not only on a breaking one. F-PER-007 states the floor, not the practice.

> *Settled with the first project file schema, whose validation is strict: a field the schema does not name makes a file invalid. An addition without an increment would leave older software refusing a newer file as invalid (F-PER-006) rather than as newer (F-PER-005), misstating the problem to exactly the user who needs it stated. Incrementing on every written change keeps the version the single truthful answer to which software can read a file.*

---

### D-053 Sibling order

`2026-08-11` `product` `architecture`

Every folder and entity carries an integer order. Things filed in the same place sort ascending on it, folders and entities together, and the order of the file's arrays carries no meaning. Two siblings sharing an order make the file invalid.

> *Settled with the first project file schema. Free filing (F-WSP-004) lets an entity sit above a folder, which ordering by array position cannot represent while folders and entities are held in separate arrays: one kind would always group above the other. A single mixed array was rejected because telling a folder from an entity in one list needs a keyword outside the validator's small set. Ties are invalid because a tied file has two readings, and a file must mean what it appears to mean (F-PER-006).*

---

### D-054 Single-owner composition

`2026-08-11` `product`

An entity is owned through composition by at most one entity, ownership forms no cycle, and both rules are enforced when a file is opened. Whether an entity has an owner at all remains optional (D-044).

> *Settled with the first project file schema. Composition is exclusive ownership, as the class diagram draws it: a part of two wholes would go with whichever is deleted first, and a cycle would leave a cascading deletion (F-MOD-005) with nowhere to end. Enforcing both on load keeps a hand-edited file from loading a structure the software cannot reason about (F-PER-006).*

---

### D-055 Product identification in the model

`2026-08-11` `product`

The identification of the product, its manufacturer, designation, and the like, is carried as attributes of the machine's root System Element. The file's top level holds the project name and no further metadata.

> *Settled with the first project file schema. What identifies the product is content of the model, read by the views that need it, not a property of the file around the model; two places stating the same facts would disagree eventually. The attributes themselves follow when attributes.md specifies them.*

---

### D-056 No provenance on import

`2026-08-11` `architecture`

Content imported from a library is copied without any record of where it came from. The project file carries no provenance fields, and will not gain them.

> *Settled with the first project file schema. Extends D-015 and D-016: imported content arrives as ordinary entities, indistinguishable from those created in place. A closed project stands on what it states, and a provenance field would be a reference back to a library the project must not depend on (D-015). Ruling it out now keeps the question from returning as a schema change (D-052).*

---

### D-057 Deliberate edit mode

`2026-08-05` `product`

The editor shows an entity read-only until the user chooses to edit it. Changes apply on Save and are discarded on Cancel, and nothing typed reaches the model before then.

> *Landing on an entity and touching the keyboard must not alter the model. Undo exists, but a gate before the change and a way back after it are both wanted, and neither replaces the other. A direct-editing interface built during the design system rethink was reversed the same day for this reason. A pattern from the design system does not override it. Specified as F-MOD-004.*

---

### D-058 Rebuilt from a plan

`2026-08-18` `architecture` `repository`

The software was rebuilt from scratch in the sandbox from a written plan, against the requirements, the metamodel and the schema. The demonstration prototype was frozen as a reference and never used as a seed. The plan fixed the module inventory, the build order and a vertical slice that proved the foundation before anything was added to it, and it was closed by an audit of the finished build.

> *D-021 already ruled the prototypes out as a basis, since they were built by exploration and would have handed on decisions nobody made. A plan written first meant each module had one job and one owner before any code existed, and the vertical slice showed the foundation carried weight before the panes were built on it. The audit that closed the build found the six load-bearing boundaries intact, the single writer, the store as the only owner of state, the one action list, the one overlay owner, the flows as the only places that ask a question, and presentation kept out of the file format. Two things were left unbuilt on purpose, derived indexes over the model and a store-held pristine state for a fresh creation, each with the trigger that would earn it. Unused generality costs every line that carries it.*

---

### D-059 One model, snapshots and a saved pointer

`2026-08-18` `architecture`

The model is one in-memory collection of nodes carrying a kind, split into the file's arrays only when written and read. History holds snapshots of the model alone. The selection is store state, repaired after an undo to the nearest surviving ancestor. The identifier counters never move on undo or redo. Whether the project is saved derives from a pointer into history, and the pointer is a sequence number.

> *One collection with a kind field means no pane tells a folder from an entity by which map it sits in, and siblings interleave in one order as the schema defines (D-053). Snapshots of the model alone keep the selection out of history, so stepping back never moves the user somewhere they did not go. Counters that roll back would reissue a number an export may already reference (D-051), so an undone creation leaves a hole instead. A sequence-based pointer survives truncation and the eviction of old entries, and deriving dirty from identity means a save, an undo and a redo agree about it without a flag to keep in step. Across sessions the derived boolean travels with the cached project, and a dirty restore seeds the pointer unreachable so no undo can pretend to reach a saved state.*

---

### D-060 Two gates and a set-aside cache

`2026-08-18` `architecture`

A file opens through two gates in order, the validator against the version the file records and then a replay through the model against the current metamodel. The checks run newer, invalid, older. The loader carries attribute content as written and seeds nothing. The cached project the browser keeps passes the same gates but is a cache. One that fails to load is set aside rather than deleted, and the software states that the previous session could not be restored.

> *The validator judges a file as its producer wrote it, which is what lets an older file be migrated rather than refused (F-PER-004 to F-PER-006). The replay is a net that should never fire. Seeding on load would give content a meaning its author did not state, which F-PER-007 forbids for migration and which holds for any load. The cache can hold the only copy of unsaved work, and persisting on change promises that a crash loses nothing (F-SES-002), so a cache that fails is kept aside where it can be recovered, and an empty workspace is never left unexplained.*

---

### D-061 Working state and session state

`2026-08-18` `architecture`

The software keeps the open project, the selection, the tree's expansion and the theme between sessions. It keeps neither scroll positions nor an unconfirmed edit. Expansion and the like are a second class of state beside the model, persisted on change, never entering history and never marking the project unsaved. The theme is kept beside the project rather than inside it, and the two themes are Carbon's White and Gray 100, the default following the system preference.

> *The user returns to what they left (F-SES-001). A draft that survived a restart would land in the model without the confirmation F-MOD-004 requires, so drafts do not survive. Session state in history would make undo collapse branches, and session state that dirties would make a glance at the tree an unsaved change. The theme beside the project means replacing the project does not reset it. The themes are a build choice under G-SYS-001, recorded here because no other artefact names them.*

---

### D-062 One overlay, one action list

`2026-08-18` `architecture` `product`

Menus, panels and dialogs share one overlay with one owner. Menus are exclusive, dialogs stack over panels, a commit closes menus and never dialogs, and every entry returns focus to what opened it. Every action the software offers stands in one list, from which the menu bar, the tree toolbar and the context menu are built. Toolbars stay inside their panes and the shell bar carries only what belongs to the application.

> *Two menus built from two lists drift the moment one is changed, and the prototype's central script grew from exactly that. One list means the menus cannot disagree with the toolbar, and a test can prove every button reachable from the menu bar. One overlay owner means Escape and focus always have one answer. Toolbars beside their objects keep an action where the thing it acts on is, and the shell bar stays the application's, with the unsaved signal, undo and redo, the metamodel and the theme.*

---

### D-063 Assisted development

`2026-08-18` `repository`

Changes are proposed by an assistant and reviewed, committed and pushed by the maintainer, who runs every git command. A commit message is one subject line in the maintainer's voice and carries no trailer. Rulings on how the code is written are pinned by tests that read the source, kept apart from the tests that exercise behaviour.

> *A solo maintainer working with an assistant needs one place where responsibility is unambiguous, and that is the commit. Nothing enters the repository unseen, and a proposed command is a proposal until the maintainer runs it. A pin that fails says a recorded ruling's expression moved, not that the software broke, which keeps the two kinds of failure apart when either happens. The working rules live in the repository's instructions file, where the assistant reads them at the start of every session.*

---

### D-064 Presentation state scoped to the browser session

`2026-08-19` `architecture`

Choices that are about the presentation and not the project, the relationship view, the splitter layout, the tab chosen per entity type and, later, a standing consent, survive a reload within a browser session and never a new session. They are kept in session storage and never in the project cache or the file.

> *A reload should return the user to what they were looking at, but a fresh session should open on the defaults, and a file should carry nothing that is about one person's screen. Session storage has exactly that lifetime. The boundary is pinned so that presentation state cannot creep into the project.*

---

### D-065 Picking in place

`2026-08-18` `product` `architecture`

Relationships are added by picking in the relationship pane itself. A pick lands at once as a provisional row or edge, an ambiguity between relationship forms is settled inline, existing relationships recede while picking, and Done commits the picks as one step. Picker mode is store state holding the subject, the picks and the chosen forms, everything else being re-derived on every render, and the subject stays pinned while the selection moves.

> *A side panel for picking was built and died. Picks that appear where the relationships already show need no second place to look, and additive marking, receded rows and a leading check, reads as adding rather than editing. Re-deriving the options on every render keeps the mode alive across commits, and a change that removes a pick clears it while one that removes the subject closes the workflow.*

---

### D-066 Relationships by direction, in one vocabulary

`2026-08-19` `product`

The relationship list shows two tables, Outgoing and Incoming, under those headings, each row reading as a sentence from the selected entity's point of view. The graph is the pane's default view. Wherever else the software offers a relationship from the selected entity, such as the menu that creates a related entity, it groups by the same two words.

> *One table with a direction column, two tables, stacked sections and a column were each tried and lived with. Two tables under the two words carried the day because a reader wants what points out and what points in as two lists, and the sentence order, subject first for outgoing and subject last for incoming, says the direction without a badge. The menu that creates a related entity was grouped the same way on 2026-09-25, after invented headings for the same idea, and a phrase that folded the direction into the row, were rejected in favour of one vocabulary for one concept across the application.*

---

### D-067 Graph routing and folding

`2026-09-24` `product` `graphical`

Edges in the neighbourhood graph route as doglegs, a horizontal stub at each end and one slant across a shared band, labels standing upright on the horizontal. Each side of the subject is grouped by relationship type. The first entity of a group is always drawn, and a group holding more shows a line beneath it offering the rest, opened per subject and forgotten when the selection moves.

> *Right-angle routes were built first, on 2026-08-18, and read badly, arrows arriving oddly and labels colliding. Doglegs, tried the same day, keep every label on one horizontal and never cross. A hundred-node neighbourhood must stay readable, and the reader looks for a kind of thing, so the fold is by relationship type. A card per group and a fixed budget of boxes were both tried and made small neighbourhoods worse, and remembering what was opened across entities confused more than it helped, so the small case looks exactly as before and the open state lives with the drawing. Extends D-009.*

---

### D-068 Risk estimation by the report's methods

`2026-09-23` `product` `legal`

An accident scenario is rated by one of three methods the project chooses in its settings, the risk matrix, the risk graph and the numerical scoring of ISO/TR 14121-2:2012, each value naming its method, its source and its clause, or by a typed rating. Each parameter is chosen from its classes, with a rationale beside it shown through its tag. The method's figure is shown read-only with the reached cell marked, and the outcome keeps the report's own notation. Only the codes and class names of a standard appear, never its descriptions.

> *The three methods were transcribed and checked cell by cell against the report, which is the only way a method may ship. Its hybrid method was dropped as the one needing the most audit, and a matrix from another source was tried and rolled back the same day as a thing shoehorned where it did not belong. The report allocates a class per parameter and its graph is only the lookup, so the parameters are chosen discretely and the figure is never a picker, which merged branches would have made ambiguous. The graph is drawn merged as the report merges it, since a fully expanded tree showed granularity the method does not have and a single index column cannot be reached without crossings. Where the report's own annex disagrees with its figures, the software follows the figures. The report never abbreviates the risk level, so the software does not either. Codes and class names alone keep the software on the right side of C-PRJ-005.*

---

### D-069 Views derived, never stored

`2026-09-24` `product`

A view is derived from the model where it is shown and is never stored. It states what the model holds, and every verdict in it is the user's own field. There are six views, the risk assessment built first and the others to follow, opened from the View menu, which lists the views and nothing else, and each exports from its own head once the formats are built, print to PDF, CSV per tab and Markdown per view.

> *Views are what F-VIE-001 promises, artefacts generated from the model rather than authored beside it. Storing one would make two places state the same thing. The no-report stance of D-004 holds in the views as everywhere, so a view never concludes. The View menu had also carried the relationship and theme switches as radio pairs, which the pane's tabs and the bar's button already show, so the menu was cut to the views. An Export menu in the shell would today be a menu with one line opening the same page, and earns a place only when something that is not a view needs exporting.*

---

### D-070 Verification results as facts

`2026-09-24` `product`

A system verification carries a Result tab with a table of runs, each with its date, who ran it, Passed or Failed, and remarks, one row per run so a failed run stays beside a later pass. A table and a date are attribute kinds of their own, a table stored as text rows within the same attribute map.

> *An earlier stance kept results out of the tool as belonging to the user's own quality system. A result is a fact about an event, not a conclusion about conformity, so recording it does not touch D-004, and a verification without its outcome is half a record. Rows rather than one field keep the history of runs, which is what an auditor asks for. Storing the table as text needs no schema change, by the precedent that a set is a joined string. Whether a scenario also carries a verdict remains open (U-010).*

---

### D-071 Privacy by design, with one consented exception

`2026-09-24` `architecture`

No server contact, no tracking, no analytics, no data collection. All processing happens in the user's browser, and no third-party asset is loaded at runtime. The one exception is a function the user invokes that names, before it runs, the service it reaches and the data it hands over, and hands over that data and nothing else, after the user's consent. Consent is asked on every invocation unless the user chooses, for the browser session only, not to be asked again, and a fetch from the software's own host, such as a project template, is not an exception since it carries nothing of the user's.

> *A tool for a manufacturer's confidential product data must not transmit it, and running in the browser makes that impossible by construction rather than by promise. That stance stands. The external diagram editor (D-073) is the one thing worth an exception, and the exception is built so that it cannot widen. The function states what and where, the requirements bind it to that (N-OPS-002, N-PRV-002, N-PRV-005 to N-PRV-007), and the consent is the user's own act with the facts in front of them each time. A choice kept per session and never in a file cannot enable the function on another device or outlive the tab. Supersedes D-011.*

---

### D-072 Diagrams as SVG with the model inside

`2026-09-24` `product` `architecture`

A system element, a protective measure and a safety function each carry one diagram on a tab named Diagram. The diagram is one string attribute holding the SVG the editor returned, with the editor's own model inside it, stored as returned and never re-serialised, and holding one page. It is shown only as an image from a data URL, and it passes the software's own check, written as its own parser, before it enters the draft and again before it is shown. Nothing enters or leaves as a file. The editor is the only way in and the browser's own saving of the image the way out. A diagram may hold up to 512 kilobytes and a picture placed in it up to 128.

> *One string fits the attribute map with no schema change, and an older build carries it untouched (F-PER-010). The editor's model inside the SVG is what lets the next edit open it again, and one page is what the picture can show. An image element grants markup no script, no document and no network (N-SEC-003), and the check refuses what would let markup act rather than draw, script, handlers, embedded documents, links to code and references outside the document (F-DRW-001). Import and export were built and then removed, since a file is the one path by which arbitrary content would enter, and the editor's own Edit Diagram gives the model to anyone who wants it as text. A data URL keeps the picture on an opaque origin when opened in a new tab, where a blob URL would give it the software's own. The tab was named for the artefact after names by type, Layout, Concept and Architecture, were tried and found to tell the user what to draw. The picture cap keeps a picture, stored twice as data, under the diagram cap. Specified as F-DRW-001 and F-DRW-002.*

---

### D-073 draw.io embed on consent

`2026-09-24` `architecture` `product`

The diagram editor is draw.io's embed at embed.diagrams.net, hosted in a frame on its own origin with permission for scripts and that origin only, loaded only when the user opens it after consent, and handed the one diagram being edited. Messages from the frame are accepted only from it and its origin, as data, and what it returns is checked as any diagram is and refused with the editor still open when it fails. The editor is configured through its documented hook to keep no draft at its origin, to hide what needs a download or a window and what would publish or share, and to show its page bar only when a diagram has slipped into more than one page.

> *The alternatives were weighed and recorded. A self-hosted copy would put tens of megabytes of unauditable code into the deployment and make the maintainer the one shipping its fixes. A built-in editor would be thousands of lines for a poor one. The file round trip through draw.io desktop needed no exception at all and was the assessment's own recommendation, and the maintainer ruled that an editor in the tool is worth a by-consent exception to D-011, provided the exception is bounded as D-071 states. The sandbox is what makes the frame safe, and it is safe only because the editor is on another origin, where the same permissions on the software's own origin would let it read the project (N-SEC-004). The frame cannot download or open a window, so the editor's own export and file items are hidden rather than left broken, while its Edit Diagram stays as the way a model travels as text. The page bar follows draw.io's own setting rather than a parameter, so it is hidden by style and shown again the moment a second page exists, with the refusal at Apply as the guard. A request for persistent storage and a rule restricting the editor's export were each tried and dropped, the first because it prompts the user for a benefit the file already gives, the second because it took Edit Diagram away. Specified as C-TEC-008, F-DRW-003, N-SEC-004 and N-OPS-003. Documented in the editor's embed and configuration pages [1] [2].*

---

### D-074 Content security policy on the page

`2026-09-24` `architecture`

The software's page declares a content security policy allowing its own scripts and styles, images from itself or from data, no connection, one frame origin and that the editor's, no object, no base and no form. The theme bootstrap moved from an inline script into a file for it, and the policy is pinned.

> *A policy the browser enforces is a guarantee a promise is not. It turns the stack's stance of D-010 into something a reviewer can read on the page, and it means a hostile drawing or a mistaken change cannot reach out even if the check missed it. The single frame origin is the whole surface D-073 opens, stated where the browser reads it.*

---

### D-075 Project kept in IndexedDB

`2026-09-24` `architecture`

The open project is kept between sessions in the browser's IndexedDB, written as an object in one transaction after every change, with only the newest state written when changes come faster than writes. The theme stays in web storage, where the bootstrap reads it before the first paint, and presentation state stays in session storage (D-064). A project the previous generation kept in web storage is moved over once. The software warns when a write is refused and when the origin's storage passes eight tenths of its quota, and it does not ask the browser for persistent storage.

> *Web storage caps an origin at a few megabytes, and a project with many diagrams outgrows it, after which the software could only warn. IndexedDB's quota is a share of the disk, and its transactions leave the previous version intact if a write fails midway. The same gesture clears both storages, so nothing changes about how a borrowed machine is left clean (F-SES-003). Persistent storage was requested once and removed the same day, since Firefox asks the user a question they cannot judge, for protection against eviction that the file as the durable record already covers. Draw.io keeps its drafts the same way, its settings in web storage, which is the usual split. Extends D-012 and D-061.*

---

### D-076 Clear browser data

`2026-09-24` `product` `architecture`

The File menu ends with an action that clears everything the software keeps in the browser, the project, its set-aside copy, the theme and the session state, after a confirmation that says what is lost, and shows the landing.

> *A borrowed or shared machine must be left with nothing. The browser's own site-data clearing does the same but from outside the software and only for those who know that clearing history alone does not reach site data. An action in the software makes the wipe explicit and complete, and a saved file is the user's and is not touched. Specified as F-SES-003.*

---

### D-077 The save surface

`2026-09-24` `product`

The bar shows one button, Unsaved changes, only while the project differs from its last save to file, and it saves. The File menu offers Save to file with the platform's save shortcut, and saving always asks for the project name first, since every save is a download and there is no silent target to write back to. The software shows no status for its own keeping of the project in the browser.

> *A button that appears when there is something to save and vanishes when there is not says the state by its presence, the way draw.io does it. "Save to file" names the one thing the user does and where it goes, now that the browser keeps the project by itself on every change, and a status for that automatic keeping would always read saved and say nothing, while its failure already raises a warning. The button had been visible at all times through a style rule defeating its hidden attribute, which is why it read as a duplicate of the menu entry.*

---

### D-079 Terms and plain prose in the requirements

`2026-09-24` `documentation`

The requirements open with a table of the terms they use, and every statement uses them. A requirement statement never names another requirement by its identifier, and only a rationale may. The requirements are written in plain sentences, without colons, semicolons or dashes as joints, except in quoted material and in a designation, and new entries in this log follow the same rule.

> *A term defined once and used everywhere cannot drift, and a statement that names another requirement binds two things a reader must unpick to verify either. Punctuation that welds clauses together hides how many claims a sentence makes, and short sentences with one claim each are what a reader can check. The reviewed requirements were rewritten to this rule in one pass.*

---

### D-082 Prototypes as tags, the specification as spec

`2026-09-25` `repository`

The proof of concept and the demonstration prototype are kept as the tags `poc` and `demo` on the commits where each last stood, and no longer as folders. The specification and the decisions live in `spec`, and `docs` is reserved for the user documentation when it exists. Working notes, proposals and the beta gate live in `notes`, flat, with a subfolder only for a note that is several files.

    app/            the published software
    site/           the published project site
    spec/           the specification and the decisions
    schema/         the data model schema files
    sources/        the sources in editable formats
    tests/          headless tests for the software
    notes/          working notes, proposals and the beta gate

> *The branches already carry when a change goes live (D-018), and a tag carries what a frozen folder carried, the whole repository as it stood, without two megabytes of dead code in every checkout and every search. The demo folder had drifted from what was published and needed a freeze commit before it could be trusted, which a tag cannot do. The published folders are named for their hosts, and docs on GitHub means the documentation of a product, so that folder waits for docs.openconformity.org and the specification takes a name that says what it is. With the generations gone, grouping notes by deployable grouped nothing. Supersedes D-080.*

---

### D-083 Messages over the relationship pane

`2026-09-25` `product` `superseded by D-137`

The records that no longer match are summarised in a status bar under the workspace and, on its button, listed over the relationship pane as the messages: a head of their own with the count, the filter and a close, and a compact table with one row per entity, its entries out of step as tags and the message the entity shows beneath its record, in the one wording. The list stands whatever is selected, a row opens its entity on the tab its record stands on while the list stays, and the close or Escape hands the pane back to Graph or List as they were. The messages are never kept across a reload. The status bar also says the model's size, and stands only while a project is open.

> *A count in a corner says that something wants a look but not what, and a fourth pane adds a region to a layout balanced on three floors, for a list that is usually empty. A status bar is the one place for what is true right now, and the messages are its first tenant. The pane that shows relationships lends its space, since the messages are relationships that changed under a record, and it already has the head, the table, the splitter and the collapse, so nothing new is drawn and Carbon's data table is what the list is. They stand over the pane rather than as a third tab beside Graph and List, because those two are about the entity you stand on and the messages are about the whole model, and a tab would put the two scopes side by side as if they were one kind of thing. A row selects while the list stays, so the list is worked through in place. A drawer over the workspace and then a tab were built first and dropped the same day. The list is derived wherever it is shown and never stored, and it says what the software knows without judging, which entities and what changed (F-VIE-002). A printable view can follow when the list is worth printing.*

---

### D-084 One tooltip

`2026-09-26` `graphical`

Every tooltip in the interface is Carbon's, shown on hover and on keyboard focus and dismissed with Escape, and the browser's own title attribute is never used. An icon-only button's label is its tooltip. A tag's name and value, or its state, is its tooltip. A field's help is the tooltip on the information glyph beside its name. A long rationale stays in a tooltip while rationales stay short, and moves to a toggletip opened by a click if they do not.

> *Carbon gives a tooltip one job, "additional information upon hover or focus that is contextual, helpful, and nonessential", and names the primary case, "the text labels of icon-only buttons", which appear on focus because the button is in the tab order. The browser's title does none of that: it never shows on focus, comes after the browser's delay and looks like nothing else on the page. Until now the field help and the tags were Carbon's and the icon buttons, the ones used all day, were the browser's, which is the inconsistency a user notices first. One helper now gives a button its tooltip and takes its title away, so a second box cannot appear.*

---

### D-085 A library is a project file

`2026-09-26` `architecture`

A library is a project file used as a source of items to import, valid against the project schema, and there is no library schema. A built-in library is content the software ships as a data module beside the example project, legislation with its text verbatim and what the maintainer or the community write themselves, never a standard's content, loaded with the software and fetched from nowhere. A user's library is a project-shaped file they build in the tool and keep, opened through the library function, which is the Annex ZA function: standards and their requirements with the lines that cover the essential requirements. Reuse of anything else is a project file opened and continued from, as a template is.

> *One shape means one schema, one loader, one validator and one migration, and a library built in the tool as a project is built. The placeholder library schema had never gained a property and is deleted, its requirement reworded. A built-in library loads with the software because the requirements ask for everything to load on the initial load, so the Regulation can be imported on a train in a tunnel; the drawing editor earns its fetch by being another application, and templates keep theirs as optional starting points. What the user's library is for is narrowed to the one use with a shape of its own, the Annex ZA mapping between a standard's clauses and the essential requirements, so that no agnostic import and no second editor is built for a case nobody has asked for. Settles the file question of U-005.*

---

### D-086 Import where you stand, one way

`2026-09-27` `product`

An import copies the picked entities of a catalogue into the project under the node selected in the navigator, a folder or an entity, and at the root when the project row is selected. The picked entities travel with their filing among themselves and the relationships among them, a picked entity whose parent is not picked landing where the user stands. A relationship to anything not picked stays behind. Nothing is recognised as already in the project, and picking the same act twice gives two. Folders in a catalogue are shelves, never imported, and checking one checks what it holds. The picker is a mode over the editor's column, the catalogues as tabs, the tree with a checkbox per row and the entity under the highlight previewed beside it by its tabs as sections.

> *Recognition by reference was built first and taken out. It made a second, invisible identity beside the identifier, could not tell a revised act from the same one, and greyed rows a user might well want twice. One way is simpler to explain and to undo. Relationships among the picks travel because an act owning its clauses is the catalogue's fact and without it the copies would not cascade, while a relationship to what was not picked has no other end. The navigator's selection as the target is the rule New entity already follows. Settles U-005.*

---

### D-087 Freeform navigator, a folder deleting what it holds

`2026-09-26` `product`

The navigator is independent of the metamodel. Entities and folders are placed anywhere in the tree, and placement carries no meaning between entities. It neither creates nor requires a relationship, and what is merely filed beneath a deleted entity moves up a level. A folder holds what is filed in it, and deleting the folder deletes that, folders and entities at any depth, each entity as any deletion goes, with what it owns through composition wherever filed and its relationships severed. The metamodel continues to govern which entities exist and how they may relate.

> *The tree is filing rather than structure between entities, since New related files the new entity beneath its subject for convenience and a measure filed beneath one scenario may protect against others. Filing owning would be a second, invisible ownership beside composition, and the two would disagree. A folder is different. Nothing lands in one unless the user files it there, it means nothing but holding, and every file manager has taught that deleting the folder deletes its content. The confirmation lists all of it first, and undo brings it back. Replaces D-044, whose other points stand.*

---

### D-088 Records of related measures and the flag on the tab

`2026-09-27` `product`

When a scenario's residual risk is rated, or a hazard's Eliminated is set, the software records the protective measures related at that time, in the entity, as the ground the judgement was made on. While the record no longer matches what is related, the measures that were removed, deleted or added since wear a glyph and say so in their tooltip, the tab the judgement stands on carries an inline notification at its top saying what changed and what to review, the entity is listed in Messages, and nothing else changes. The record is written afresh when the judgement is saved again with its value changed, or when the user presses Mark reviewed, in an edit into the draft and in view as one undoable change. There is no interlock, a residual risk can be rated without an initial one and a rating can be emptied.

> *The rating is a judgement about the measures in place, and the software cannot know whether a changed set of measures changes the judgement. So it keeps the ground and points at it rather than deciding. A note under the record itself said what happened but not where to act, a helper under one field said too little for a tab whose rationale and evaluation rest on the same ground, and Carbon's inline notification is made for a section. Marking reviewed is a decision in its own right, so it is a change in the model that undo can take back, never a dismissal that hides the bar until the next visit. Interlocks between the ratings were tried and removed for reading as a broken field.*

---

### D-089 One voice to the user

`2026-09-27` `product`

The words the software says to the user follow the rules kept in notes/proposals/language.md. A dialog that asks has a question for its title and its button repeats the title's verb. One verb for one action, delete, remove, discard, clear. Consequences are counted, and composition is said as part of. A toast's title is the outcome, a refusal's is Could not and the verb. The model is the project. A relationship is added and removed, and a record's entity is added, removed or deleted since. A menu entry that asks for more before it acts carries an ellipsis, a menu of choices or a mode does not.

> *The texts had been written one at a time across months and read that way, three words for one thing, metamodel words reaching the user, weight uneven from one dialog to the next. One pass over every string with a short set of rules fixed that, and the rules are kept where the next string can be checked against them. Attribute help texts follow the same rules and are held to the attributes document by the tests.*

---

### D-090 Modes over the panes

`2026-09-27` `product`

A function that takes over a region for a while is a mode. The messages stand over the relationship pane, the library picker over the editor's column with the relationship pane hidden, and the diagram editor over the whole workspace with every action of the model held still. Each has a head naming it and carrying its actions, a way out in the head and on Escape, and none is kept across a reload. While a mode is open the panes beneath keep their state and take it back when it closes.

> *Dialogs cap width at Carbon's largest modal and suit a decision, not work. The messages need the pane's width, the picker needs the navigator alive beside it for where the picks land, and draw.io needs more than a column for its own chrome. One anatomy for the three means one thing to learn. The diagram editor holds the model still because a mode is not modal, and the menu bar stays live above it. Generalises D-083.*

---

### D-091 The specification in one folder

`2026-09-27` `repository`

The specification stands alone in `specs`, the requirements, the metamodel and the schema, and nothing else. What is written about the project rather than being it stands in `notes`, the background, the decisions, the attributes while they still move, and the document template at its top, and under `proposals` and `gate` what is in flight. Every folder at the root is named in the plural for the several files it holds.

    app/            the published software
    site/           the published project site
    specs/          the specification and the schema
    sources/        the sources in editable formats
    tests/          headless tests for the software
    notes/          the decisions and the working notes

> *The schema is a governing document like the others and stands beside them in the precedence table, and a folder for one file was one folder too many. The decisions are not a specification, the specification has precedence over them, and the background and the template are about the project rather than part of it, so they left the folder. Notes keeps its name, since these are the notes that last, and what is in flight stands one level down, where a reader finds the record above the working material. The attributes document is derived and changes with every field, so it stays a note until it is frozen, which also lets the whole specification folder be guarded as one. A docs folder is kept for a documentation site later. Amends the layout in D-082, whose point about the prototypes stands.*

---

### D-093 The save names the file

`2026-09-26` `product`

Save to file asks for the file's name, prefilled from the project's name as the filename it makes, and the project's own name is never changed by a save. The project is renamed on its own tab. The set-aside copy is saved through the same question.

> *The question had asked for the project name and renamed the project on confirm, so a user naming a download renamed their project without meaning to. A file's name and a project's name diverge in every desktop application without harm, and the field says what it names. Amends D-077, whose point that every save is a download with no silent target stands.*

---

### D-094 No hidden content

`2026-09-26` `product` `architecture`

A project holds nothing its author cannot see in the software. A choice that hides a group clears what the group held, at the save that changes the choice on the entity, at the save of the project for a choice the entities read from it, and on opening a file that arrives holding such values, each after a question naming what is cleared. Content no definition of this revision presents is kept as written and stated when the file is opened. Ratings are not kept across a change of the risk estimation method. Trying another method means saving the project and opening a copy.

> *A project cleared to serve as a template, or handed to someone else, must not carry what was written under a choice since changed, since a reader of the file would find it where the author could not. Keeping the old method's ratings for a switch back was proposed and rejected for that reason. A file the software did not write in this revision can hold such values, as the example once did, and the schema checks structure and not the choices in force, so the check runs on opening and the same question is asked. Unknown content is kept because deleting it would destroy what a newer revision wrote, and stating it keeps the file known to its owner, as F-PER-009 does for a migration. Specified as N-SEC-005 and the clause added to F-PER-010.*

---

### D-095 No user-defined risk method

`2026-09-26` `product`

The project chooses one of the three risk estimation methods of D-068 or none, and with none chosen the ratings are typed as text. No method of the user's own is defined in the settings.

> *A method the software cannot check would offer parameters it could not rate, and the free text rating already serves the assessment that follows a method the software does not carry. Closes U-011.*

---

### D-096 The risk evaluation is the verdict

`2026-09-26` `product`

The scenario's Risk evaluation field, the modeller's own judgement whether the residual risk is acceptable and why, is the verdict on the scenario. No separate yes or no stands beside the rating.

> *The judgement and its reason belong together in one place, and a choice beside the text would say less than the text does. Closes U-010.*

---

### D-097 The editor's tabs and labels

`2026-09-26` `product`

A type's own attributes stand on its first tab, named by the last word of the type's name, and every type ends with a Notes tab. A group earns a tab by a distinct task, such as a verdict or an estimate, or by a set of fields about one concern, never by a single field and never by the identity alone. An entity is labelled by its reference and its title with a space between, or by its title alone, superseded on the label by D-122. An entity set out of play by a decision, Applicable No or Eliminated Yes, stays in the model and is shown in the one grey the interface uses for everything out of play, Carbon's disabled strength.

> *Recorded from the attributes document when its prose was cut to the tables. A first tab named for the type reads as the thing itself, and a Notes tab on every type gives every pane its tab bar and a place for what fits nowhere. The reference's own citation form is the label's delimiter, so nothing is bracketed. The grey stands below the contrast floor for text on purpose, so out of play reads at a glance, the row staying selectable and the editor showing it at full strength.*

---

### D-098 The rating's face

`2026-09-26` `product`

A rating shows as a cell of tags, what it comes to and the code of each parameter chosen. A code is a value's first word, or its second where the first holds no digit, and for a number the initials of its name before it. What the rating comes to wears Carbon's status colours, error for high, warning for medium, the check for low and the check in the secondary colour for negligible, whichever method's word says so. A parameter with a rationale is underlined, and its tooltip carries the reasoning beneath the parameter's name and value.

> *Recorded from the attributes document. Tags keep the rating's whole face on one line, the tooltip carries what a tag stands for, and the rationale rides with its parameter rather than in a field of its own, so the rating is read as one.*

---

### D-099 The safety function's tabs

`2026-09-26` `product`

A sentence about what happens stands on a story tab, Behaviour for the nominal path and Fault handling for the faulty one, and a quantity or an interface stands on Characteristics. Fault handling is self-contained, the faults to be detected, the means of detection, the reaction with the state it brings the machinery to, the two times, the indication, the recovery and the power disturbances. What a standard requires of the design beyond the level stands in one text, the specific design targets, in the standard's own terms. The functional safety standard is the function's own choice, and the required integrity level is chosen in the one slot beside it under one name, whichever standard's term it is.

> *Recorded from the attributes document. The state a fault brings the machinery to stays within the reaction because reactions differ by fault, and a list of reactions carries its states line by line. Power disturbances stand alone because the function cannot react to a lost supply by its own logic, where a lost communication is a fault like any other. Design targets differ from standard to standard and are complete for none of them as fields, so fields that fit one standard and not the next were not made. A machine designed to one standard commonly holds a subsystem designed to another, so the standard is not the project's. Another standard is named in the design targets or the notes until it earns a place in the list.*

---

### D-100 The protective measure's step

`2026-09-26` `product`

A measure belongs to one of the three steps the Regulation orders in Annex III 1.1.2, under names of our own. Safe design removes the hazard or holds it back by the design itself, protection is something added that stands between a remaining hazard and the person, and information tells the user of what is left. The kind beside the step is the modeller's own word for what the measure is.

> *Recorded from the attributes document. The test that sorts a measure is what happens if it fails. In the first step nothing, since the hazard is gone. In the second the hazard reaches the person. In the third only the person's own care stood there. The finer sort a project sorts its measures by is its own and not a list's, so the kind is text.*

---

### D-101 The notified body's notification

`2026-09-26` `product`

A notified body carries its address and its own website beside its number and name, and a Notification tab holding what the Commission's register says of it, the act it is notified under, the Member State that notified it, its entry in the register, the procedures it may carry out and the products it may assess. It carries no description.

> *Recorded from the attributes document. The declaration of conformity cites a body by name, address and number, and the address ends in the Member State that notified it. What the body is, the register says. What it does for this product, its relationship to the conformity assessment says. Who was dealt with and how it went is what the notes are for. The Notification tab is what is checked before a body is engaged.*

---

### D-102 The attributes document is a specification

`2026-09-27` `repository`

The attributes document stands in `specs` beside the requirements, the metamodel and the schema, as `specs/attributes.md`. It is tables and conventions, held to the code by the tests, and guarded with the rest of the specification. F-MOD-003 names it there.

> *D-091 kept it a note while it changed with every field. It stopped changing that way when its prose was cut to the tables, and a requirement pointing at a note ranked below the metamodel inverted the precedence table, which the security review noted. Amends D-091.*

---

### D-103 Formal documents, reviews and working material

`2026-09-27` `repository`

What governs the software stands in `specs`. Every other document kept current stands in `docs`, formal and written to the template, the background, the decisions, the security model, the verification and the template itself, beside the user documentation. Every review asked for stands in `reviews`, each made against a state of the code and not kept current. What is in flight and meant to go stands in `temp`.

    app/            the published software
    site/           the published project site
    specs/          the specification and the schema
    docs/           the formal documents, kept current
    reviews/        the reviews, each against a state of the code
    sources/        the sources in editable formats
    tests/          headless tests for the software
    temp/           the working material, meant to go

> *The notes had become formal documents that other documents and audits point at, and a folder named for notes undersold them. A review is a record of one moment, so it stands apart from what is kept current, where any review a chat is asked for finds its place without a decision. The working material, the views proposal and the beta gate, is the one thing meant to leave the repository, and its folder says so. The user documentation shares `docs` until a documentation site needs its own folder. Amends the layout in D-091.*

---

### D-104 Views leave as an Excel workbook

`2026-09-27` `product`

A view is saved as an Excel workbook, one sheet per tab named as the tab, with the group heads merged over their columns, text wrapped, thin borders, the heads bold and held in view, and a rating's cell in its tone. The software writes the format itself, the Office Open XML of ECMA-376, and every cell as text. Print waits until the views settle.

> *A CSV carries one sheet and no formatting, so every user would merge, wrap and colour by hand what the software already knows, and a spreadsheet splits a CSV by the separator its region expects. The format is an open standard any implementer may write, so no dependency and no licence comes with it. Written as text, no cell can become a formula when the workbook opens, which a CSV cannot promise. A print layout was built for the risk assessment and taken out, since each view would need its own before the views have settled.*

---

### D-105 A workbook formatted for reading only

`2026-09-27` `product`

The workbook a view is saved as keeps its group heads merged, its text wrapped with cells at the top, and its head rows on Carbon's grey and held in view. It carries no bold, no borders and no tones. A rating's value and the text given for it share a cell as "Serious: the rationale", and in the view the text runs on after the value's tag.

> *The user formats the workbook for the purpose at hand, and every rule the software sets is one to undo first. What stays is what every reader needs and no one would take out. A value and its reason read as one statement, on screen and in the cell. The colon labels the statement rather than joining two clauses. Amends D-104.*

---

### D-106 A workbook with no colour

`2026-09-27` `product`

The workbook a view is saved as carries no fill on its head rows. Its formatting is layout alone, the group heads merged and centred, text wrapped with cells at the top, the head rows held in view, and the columns set to their text.

> *A colour is a choice about looks, and the user makes those in the spreadsheet for the purpose at hand. Amends D-105.*

---

### D-107 The safety function specification

`2026-09-27` `product`

The second view is the safety function specification, one block per safety function holding only what it says for itself and what relates to it directly: its heading and description, its relationships named from its side, and a table of field and value for each of Behaviour, Characteristics and Fault handling, the required integrity level in force after the standard. One tab holds every function and one tab each holds a function alone, and a save follows the risk assessment's rule. It is saved as Markdown, with any markup a field holds escaped, and its diagram and notes stay in the editor.

> *A specification is a document to hand on, to a designer, a supplier or a reviewer, and Markdown is a document every tool reads and every repository shows. The view reads the safety function's own tabs, so a field added there appears here without a change to the view. A field left empty shows a dash, since a gap in a specification is worth seeing. The notes are the modeller's own remarks, and a diagram does not travel in a text file.*

---

### D-108 Notes and diagrams in the views

`2026-09-27` `product`

The views carry the notes, as the risk assessment's last column and as the specification's last part, and the specification carries the safety function's diagram before its notes. A safety function's relationships stand each kind under a heading of its own, as a table of identifier and title. Saved as Markdown, a specification with diagrams is a zip of the document and a folder of the diagrams as SVG files, each linked from the document by its path, and one without is the document alone.

> *A view is read by someone who does not open the model, and the notes and the diagram are part of what the modeller wants read. A diagram in a Markdown file is a link, and only a file beside it shows in every viewer, where a picture written into the text shows in few. The diagrams are the ones that passed the drawing check. Amends D-107.*

---

### D-109 The specification in numbered parts, sub-functions under their parent

`2026-09-27` `product`

A safety function in its specification is numbered parts in the editor's order: its description, its relationships with each kind a numbered sub-part, Behaviour, Characteristics, Fault handling, its diagram and its notes. The numbering starts again in each function. A function is followed by the functions it decomposes into, depth first, and a tab stands for each function no other decomposes into, holding those beneath it, beside the tab that holds every function.

> *Numbered parts let a review point at one, as SF-2, 2.3, and follow the form the project's own documents take. A decomposition has one parent, so the functions form a tree, and a tab for each trunk keeps the tab row short while a part of a function is read with the whole it belongs to. Tabs within tabs are not a Carbon pattern. Amends D-107.*

---

### D-110 A tab for each safety function

`2026-09-27` `product`

The specification has a tab for every safety function, holding that function alone, in the order of the first tab, so each function stands right after the one it is part of. A save from a function's tab takes that function only.

> *A specification is handed on one function at a time as often as whole, and a save should hold what the tab shows. The order and the designations carry the decomposition, and each function names the one it is part of. Amends D-109.*

---

### D-111 The specification reads as a document

`2026-09-27` `product`

Each safety function is a numbered chapter, its parts numbered within it, in the view and in the Markdown alike, and a function's own tab makes it chapter 1. Saved as Markdown, the document opens with its title, a line naming the project and the date it was saved, and, where it holds two chapters or more, a list of contents linking to each by the anchor GitHub gives its heading.

> *A specification is read away from the software, so it has to say where it came from and let a reader find a function in it. Chapters numbered like the project's own documents let a review point at a part. The anchors are GitHub's, which most Markdown tools share, and in a tool that makes them otherwise the list still reads. Amends D-109.*

---

### D-113 The beta open to everyone

`2026-09-27` `architecture` `repository`

The beta at app.openconformity.org is open to everyone, with no login. The gate D-081 put in front of the deployment is taken down, and its Worker and settings leave the repository with it.

> *The software keeps nothing on the host, so the login decided who could try the beta and guarded nothing of any user's. An open beta reaches anyone the tool is meant for, and the landing page asks them for feedback at the project's address. Without the gate the headers the host sends are read from the software's own response.*

---

### D-114 Folders travel with a catalogue

`2026-10-04` `product`

A folder in a catalogue is picked like an entity, with everything in it, and a picked folder is imported as a folder with its name, nested as the catalogue nests it. A folder with nothing in it imports as an empty folder.

> *The library's folders were shelves that never travelled, which left a catalogue of folders alone, a recommended project structure, with nothing to import. A user starting a project typed the same folders every time. The model already holds folders and entities as one kind of node, so the picker and the import treat them alike, and the metamodel is untouched. Amends D-086.*

---

### D-115 The security model as a forward process

`2026-10-06` `documentation`

The security model in `docs/security.md` reads forward in one process. Scope and system describe and judge nothing. Threats are identification, one section per boundary. A scenario is rated before the controls act and names the controls it demands. A control is stated as a requirement would be and names the requirement that holds it, where it is implemented, and what verifies it. A control with no requirement is a gap, and the control is the proposal. The evaluation holds each scenario against its controls. Each link is written once and points forward, and the model is read again at every release.

> *The model had described what the software does, and its links between threats, scenarios, controls and requirements were written in three places and had drifted apart, so a control could stand against a threat no scenario tracked. Stating controls as what shall hold turns the model from a record of the code into the analysis that feeds the specification, which is the loop a living model needs. A scenario is the unit that is rated and evaluated, so it is the unit a control answers. The method mirrors the hazard analysis the project's own domain uses, identification, analysis, requirements and evaluation.*

---

### D-116 A checklist carried with permission

`2026-10-07` `legal` `product`

The library ships FMV's checklist of hazards and hazardous conditions, the section "Checklist of hazards and hazardous conditions" of the PHL template, version 2.0, as a catalogue of Single Hazards. On 2026-10-07 FMV replied by email that carrying the English list in the software, which the request described as open source and a hobby project, is fine with them, on the undertaking to name the authority as the rights holder with a reference to the source. The content stays FMV's, reproduced with permission, and is not under the project's licence. About names FMV as the source with a link to where the template is published.

> *A project starting its hazard identification needs a list to pick from, as the legislation catalogue gives it requirements to pick from, and FMV's list is in use in Swedish machinery safety work. D-036 treats content as protected unless established otherwise, and permission from the holder is the way to establish it for one item. The permission covers the software and its public source with attribution, not a licence to others, so the checklist is not part of the EUPL grant, as the fonts and the icons are carried under their own licences.*

---

### D-117 A copy carries attributes and no relationships

`2026-10-14` `product` `superseded by D-121`

Pasting a copied row creates a copy of the row with everything filed under it, each with a new identifier and every attribute as stored, and no relationship. The copy is taken from the model at the paste, and the mark is kept so a second paste makes another copy.

> *A hazard, a scenario or a requirement is written once and repeated with small changes, and a copy saves the retyping. A relationship states that two particular entities are connected, and a copy is a new entity that nobody has connected yet, so copying relationships would assert connections no one made. Attributes are the entity's own words and travel with it. The identifier is new because an identifier names one entity, as the file format requires. Holding the identifier rather than a snapshot keeps the mark small and the paste honest to the model as it stands.*

---

### D-118 The check runs on GitHub before a push reaches main

`2026-10-14` `repository`

Every push to develop and main runs the test suite and the browser drives on GitHub Actions, from `.github/workflows/check.yml`, with the type check added once it exists. A rule on main requires that check to have passed on the commit pushed, applied to the maintainer too, and requires the commit to be signed. The maintainer signs with the SSH key already in use. The software is deployed from main as before, and no pull request is required, since a commit that passed on develop carries its result to main under a fast-forward merge.

> *The host serves main the moment it is pushed, so the only place a check can stop a bad commit is before that push, and a rule on main is the only thing that makes the check unskippable, by the maintainer as much as by a stolen credential. A workflow runs on GitHub's machines and adds nothing to the software, so the stack holds. Node runs the suite where the runner has no JavaScriptCore, which the test script's fallback allows, and the drives run under the runner's Chrome. A tag deployment would add a step without adding a guarantee the rule does not give. Signing costs two lines of configuration and lets a commit's author be checked rather than assumed, which the review of 6 October asked for. Settles #42.*

---

### D-119 The selection is the scope, and what a row stands for

`2026-10-16` `product`

The tree selects several rows after the ARIA tree view pattern's second model, where an arrow key moves the selection and a modifier keeps it, with one key of the software's own that selects a row with everything under it. An action acts on what the selected rows stand for. A folder stands for what is filed in it and an entity stands for itself. So a copy takes a folder with its contents and an entity alone, with a selected child under the copy of its selected parent, a deletion takes a folder with its contents and an entity alone, its parts by composition going with it as the model requires, and a cut or a drag moves the rows with what is filed under them, as moving one does. Edit with several entities of one type opens the type's form empty and sets only what is filled, with no question before the form, an empty field leaving a value alone, and no action for the bulk edit alone. Move to is removed, since Cut and Paste are the keyboard filing path.

> *Each action had decided for itself what a selected row brought along, and the result felt arbitrary. One rule for what a row stands for, stated once, lets every action be read from it. A folder has no meaning but its contents, which is why it brings them. An entity is a thing in the model, so selecting it selects it, and what happens to what is filed under it depends on what the action does to filing. Copying and editing do nothing to filing, so they leave it alone. Moving changes where the row is filed, so what is filed under it comes along, as a drag has always done. Deleting removes the row, and the model says what else goes. The pattern is followed for the keys so that a keyboard can make every selection a pointer can, which N-ACC-003 requires, and its gap, a key for a subtree, is filled by one named as ours. Supersedes D-117 on what a copy carries.*

---

### D-120 One mode at a time

`2026-10-17` `product`

The software has five modes, an edit in the editor, a picking of relationships in the tree, the library over the editor, the diagram editor over the workspace, and a view over the workspace. One is open at a time, and a mode is left by its own buttons, Save, Done, Apply, Cancel or Close, or by Escape. While a mode is open, every action but the mode's own and the help surface stands down in the menus, the toolbar and the keys, the file surface, Undo and Redo among them, so no file is saved and no history moves with work half done. Editing is a mode like the others and is left by Save, Cancel or Escape. Every mode has the same shape. A primary action and Cancel stand in the head of the pane the mode owns, Cancel to the left as Carbon places it, Save and Cancel for an edit, Done and Cancel for a picking, Import and Cancel for the library, Apply and Cancel for a diagram, Close for a view, and Escape is Cancel from anywhere on the page, asking only where a draft is dirty. The tree under a mode does only what the mode asks of it. Under a picking a click picks a candidate, under the library a click sets the import target, and under every mode any other click, a right click and a drag do nothing. The messages over the relationship pane are not a mode, since they own nothing. The store answers which mode is open, from its own flags and from what the editor tells it.

> *Each mode had been built on its own and every action checked what it thought of, so two modes could open together and an action could run under a mode that should have owned the interface. One rule stated once lets every action be read from it, and one place that answers the question keeps the actions honest. The discard question stays, but in one place, leaving the edit by Escape or Cancel, so it never fires from a stray click in the tree, and a user who wants to look at another entity leaves the edit first, as in any form. Settles #76 and #77.*

---

### D-121 A copy carries the relationships between the copied rows

`2026-10-17` `product`

A paste of copied rows makes, between the copies, every relationship whose both ends were among the copied rows, a folder's contents counting as copied, and makes no relationship to anything left behind. A copied composition keeps one owner, since both ends are new.

> *A connection between two copied things has one meaning, and a connection to something left behind has several, whether the copy should relate to the same outside entity, to another or to none, so the first is copied and the second is left to the user, who relates in one pick. This is what every tool where things are connected and copied does, diagram editors first. Supersedes D-117 on what a copy carries, and completes D-119, which left the relationships for later.*

### D-122 The reference stands in brackets

`2026-10-17` `product`

An entity carrying a reference is labelled by the reference as written, in square brackets, then a space, then the title, or by either part alone, everywhere a label is shown. Nothing is shortened or derived from the reference.

> *A reference and a title in one face and one colour ran together, and a colour or a face cannot tell them apart once the label leaves the tree for a toast, a question, the graph or a view. Brackets keep the distinction in the string, and they are the tag and citation form the readers of standards and safety files know. The reference is free text, so a derived short form would guess at a form the user may not have used. Nested brackets at a lettered point are the price. Supersedes the label sentence of D-097. Settles #52.*

### D-123 The library is one tree and its preview the editor's view

`2026-10-17` `product`

The library shows its catalogues as the open groups at the root of one tree, the picks one set across them and one import landing them all. The entity under the highlight is shown as the editor shows it, its tabs and every field of the type, filled or not, with the dash where a field holds nothing and no record of related entities, since the entity is not the project's.

> *Catalogues as tabs kept the picks of one apart from the picks of another, and an import had to be repeated per catalogue. One tree is the shape the navigator already teaches, and one pick set makes the import across catalogues fall out of it. The preview had its own rendering, every tab of the type as a fold, which said more about the type than the entity and was a second form to keep in step with the editor. The editor's own view costs tabs that hold nothing for a catalogue entity and a wider floor for the preview, and buys one form, one mental model, and the certainty that what is seen is what lands. Amends D-086 on one catalogue at a time. Settles #51.*

### D-124 The navigator folds to its toolbar

`2026-10-17` `product` `superseded by D-146`

The navigator collapses to a strip one button wide, its toolbar stood on end with the collapse chevron at the top, the filter and the tree hidden, and the editor column taking the width. The chevron stands last in the toolbar after a spacer, as the relationship pane's stands last in its head. There is no state between open and folded, a drag of the splitter snaps the pane shut past half its floor and open again past the same point, and the filter key opens the pane before it focuses the filter. The folded state is session state like the relationship pane's, kept across a reload and never in a file. The strip is a launcher, not a place to work. An action pressed in it opens the pane before it runs, a magnifier shown in the strip alone opens the pane on the filter, and picking a relationship opens the pane, since the picking is done in the tree.

> *The relationship pane folds to its head with every control still working, so the navigator folds to its toolbar with every button still working, and the two panes answer the same gesture the same way. The folded strip is Carbon's rail, the side navigation at icon width with its items in a column, and the binary form is what every tool with a collapsible side pane does, nothing reflows item by item. The toolbar had room for the chevron once Move to had gone, so the floor stayed where the preset was. An action run while the tree is hidden would be run blind, the new row unseen, the question asked about a selection out of view, so the strip opens the pane first, which is what VS Code's activity bar does. Settles #73.*

### D-125 A refused change is rolled back by the store

`2026-10-17` `repository`

A commit whose change refuses after an earlier step has already changed the model is undone by the store, which puts back the model as the history holds it at the cursor and the counters as they stood before the change. No flow tries its steps on a copy for the sake of atomicity, and the import keeps its trial copy for the question it asks before it commits.

> *Three flows could refuse after a step, and a copy per flow would have been three copies to keep right and a fourth the next time a flow grew a second step. The history already holds a clone of the model as it stands, so putting it back on a refusal costs one function and holds for every flow, those three and any written later. The counters are restored with it so that a refused change skips no identifier. Settles #29, by the store rather than by the copies the issue proposed.*

### D-126 A view is named for the artefact it exports

`2026-10-17` `product`

A view carries the name of the artefact it exports, the subject and the kind of document, the risk assessment report and the safety function specification. A view added later is named the same way.

> *The views are the documents a reader outside the tool takes away, and a document is known by its kind, a report tells what was found and a specification what is to be built. The risk assessment view was named for the activity and read as one. The principle that the software draws no conclusion is untouched by the word, the report holds what the model holds and nothing the model does not. Names the rule the candidates of #65 will follow.*

### D-127 Every entity carries a diagram

`2026-10-23` `product`

Every entity type carries a Diagram tab before its Notes tab, one drawing held as SVG text and shown as an image, as five types did before. The project does not.

> *Five types had the tab and thirteen did not, by a guess at which things get drawn. A hazard sketched where it arises, a task as a flow, a requirement's context or a standard's clause tree are as plausible as the five, and the user is the one who knows. One rule, every entity can carry a diagram and notes, is simpler to state and to remember than a list. The attribute key is the one the five used, so the schema stays at version 1 and every file opens as it was. The project stays without, its first tab being the file's own record rather than a thing in the model. Settles #90.*

### D-128 An action reveals what it acts on

`2026-10-23` `product`

An action on the selection opens the folders above every selected row, and the project row, before it asks or changes anything. Delete, Edit, Cut, Copy, Paste, Move up, Move down, Add relationship and Select subtree all do, from the menu, the context menu, the toolbar and the keys alike.

> *A selected row under a closed folder stays selected and out of view, and an action on it then ran blind, a question about rows nobody could see, a move among siblings out of sight. The rule the library strip follows, open the pane before the action, is the same rule one level down. Settles #92.*

---

### D-129 A safety function specified in six chapters

`2026-10-25` `product`

A safety function's tab is six numbered chapters under its identifier and label. Risk assessment names the hazards, scenarios and measures the function reduces, Safety concept the function's own tabs with its diagram and notes, Architecture the functions it is part of and decomposes into and the elements it is allocated to, Requirements the system requirements expressing it, Verification the verifications of those, and Results each verification's runs. A requirement and a verification are a subsection each, headed by identifier and label, as a table of field and value over every attribute of its type in the editor's order, a drawing and a table left out and the designation and the title the heading carries. An entity of the risk assessment or the architecture is a row of identifier, designation and title, its own place holding the rest. The pane keeps a function to the width of a page of A4 on its side, the named rows sharing their columns across tables. There is no tab of every function. Saved as Markdown, a tab is one document, the function under the view's title with a contents list of its chapters and their tables.

> *The specification was the function's tabs and lists of labels under one heading, which told a reader neither why the function existed nor what was demanded of it. Its readers, the designer, the verifier, the assessor and a supplier, each need one chapter, and the requirements and verifications in full, since those are what the function is held to. The hazards, scenarios, measures and elements are named only, because their fields printed in rows did not fit the width of a page, and the risk assessment report holds them. Reading a subsection from the type's definitions keeps a field added to a type in the specification without a change to it. Amends D-110 and D-111. Settles #91.*

---

### D-130 One file per artefact

`2026-10-25` `product`

A view saves as one format. The risk assessment report saves as Excel and the safety function specification as Markdown. A register of the safety functions is no longer written.

> *A view laid out for two formats is laid out well for neither, and the register had become a second specification with its own shape. A spreadsheet suits the report, which is rows to filter, and a document suits the specification, which is chapters to read. A third format, such as Word, would be a view's own choice when it comes. Supersedes D-112.*

---

### D-131 One value per cell in the risk assessment report

`2026-10-25` `product`

The report holds one value per cell. The scenario stands as identifier, designation and title, each related list of hazards, actors, tasks, measures and the safety functions realising the measures as a group of identifier, designation and title under the type's name, a line per entity in each, each rating as a group under its name holding every parameter headed by its name with its rationale beside it and the rating it comes to, and the risk evaluation and the notes under Conclusion. A phase's tab is named by the phase's title alone, as its sheet is. Every group stands alone, so the head is two rows, and the pane and the workbook lay it out from one grid. Every column is named in full, Hazard identifier, Initial severity rationale, in the pane and the workbook alike, so no two columns share a name and a sheet made into a table keeps them.

> *An identifier and a title in one cell, or a value and its rationale, read as a label in the pane and as a cheap merge in Excel, where a reader wants to filter on the identifier or read the rationale beside the value. A list of several entities stands in three columns too, a line per entity in step across them, since that read cleanest of the forms tried. The bands Hazardous situation and Risk reduction over the groups were tried and dropped, since a third head row cost more than the two names said. The safety functions are one step from the scenario, through its measures, and say what realises the reduction, which is where the report's reader stops asking and the traceability of requirements and verifications is another view's. One grid for the head keeps the pane and the sheet the same. A phase's designation left the tab because Excel refuses the brackets in a sheet name and the tab is a grouping, not a key.*

---

### D-132 The safety function specification as a workbook

`2026-10-25` `product`

The safety function specification is six tables over every safety function, Risk assessment, Safety concept, Architecture, Requirements, Verification and Results, one per tab of the view and one per sheet of the workbook it saves as, and it saves as Excel alone, every function whichever tab is open. Each row opens on the function's identifier, designation and title. Risk assessment names the hazards, scenarios and measures the function reduces, three columns each, a line per entity. Safety concept holds every attribute of the function, a column each under its tab's name. Architecture names what the function is part of, decomposes into and is allocated to. Requirements is one row per function and requirement expressing it with the requirement's attributes, Verification one row per function, requirement and verification with the verification's attributes, and Results one row per run. The functions stand in tree order. The pane shows each table as its sheet, so it shows no diagram. The Markdown is no longer written.

> *The specification was a document per function, and its readers open a workbook, filter it and trace across its sheets, as they do the risk assessment report. Six tables over every function give them that, a function's row on every sheet joining the sheets, where a document per function could be neither filtered nor compared. The tables share the report's columns, a function, a hazard or a requirement as identifier, designation and title, so the two artefacts read alike and a project workbook can hold both. A sheet has no page, so the layout a document asks for is not asked. Amends D-129 and D-130.*

---

### D-133 The model workbook

`2026-10-26` `product`

The model workbook is a view of the whole model, a tab per entity type in metamodel order with the project first and the relationships last, saved as Excel alone, every tab whichever is open. A row is one entity in tree order: its identifier, where it is filed, the folder's path of names or the entity it is part of, every attribute under its tab's name read from the type's definitions, a drawing left out and a verification's runs a line per run, then one column per relationship label the type takes part in on each side, under Incoming and Outgoing as the graph lays them out, named by the label alone and read from the row's entity, holding the far ends' identifiers a line each whatever their type, and named by its side too in the sheet where a label stands on both. The project is its name and attributes as field and value, and the relationships one row each, source, label and target.

> *The model belongs to the user, and the raw export is the one artefact that holds all of it in a form another tool reads. A tab per type with every attribute is the editor laid flat, and the relationship columns let a reader follow a link to the far type's tab without a lookup the software cannot write. They are named by the label since the far type alone does not say what the relationship is, European legislation standing for harmonised under on one tab and for contains on another, and the label read from the row's entity is the sentence the graph draws, HST-001 harmonised under LEG-001 whichever tab is open. The far ends of one label stand in one column whatever their type, since the identifier's prefix names the type and a column per pair of types would split derives from in three. The identifiers alone stand in those columns because the far type's own tab holds the rest, where the risk assessment report, read on its own, names its entities in full. Settles #84.*

---

### D-134 The revisions as a table, the first migration

`2026-10-31` `product`

The project's five revision fields, version, date, author, role and changes, become one table named Revisions on a tab of its own, a row per revision with the columns revision, date, author and changes, the way a verification's runs are, the author a multiline field holding who on its first line and in what capacity on its second, where the role was a column of its own for a day. The rows are not numbered, the revision being the row's own mark, where the runs keep their running number, by the rule that a table opening with a text names its rows itself. A text column is as wide as its content, so the mark stays narrow. The schema moves to version 2, the structure unchanged and the constant alone raised, with the first step of the migration chain carrying a version 1 file's five values into the table's first row and removing the five keys, silently, since every value is placed. A saved view names the latest revision, its mark and date, in its saved line and in a workbook's core properties beside the software that wrote it. The example carries two revisions. The version 1 pin accepts the keys the migration places, and a version 2 fixture and names list stand beside the version 1 ones.

> *A technical file is kept under revision, and a reader of a document from it asks which revision it came from. One revision on the project, overwritten by the next, kept no record, and the undo history is a session's. A table is the shape the runs already have, so no new control is built. The tab is named Revisions and not Changelog since a row is a revision, the help texts say so, and the software's own release record is the changelog. Author and role were two columns for a day and became one cell on two lines, the role never having been a fact on its own but the capacity that author acted in, so the two lines keep both texts as written with their tie visible, and the migration writes a version 1 file's two fields into that one cell. A field on the first tab showing the latest row was considered and left out, as a second place for one fact in an editor with no read-only field. The migration is real although small, since the five keys become one and an older release would otherwise show five empty fields with the revisions kept as unknown content, where F-PER-005 wants it to refuse the file as newer. Doing it at the beta, with few users, is what the freeze of version 1 was written for, and the first migration is best made on a case where every value lands. The step says nothing because F-PER-009 asks for a notice where content is kept as legacy or left unplaced, and nothing is. Settles #93.*

---

### D-135 The software attached to each release

`2026-10-31` `repository`

Each release carries one asset, a zip of `app/` as it stands at the tag, named openconformity-<version>.zip and unzipping to a folder of that name. A workflow builds it on a pushed version tag and attaches it to the release of that tag, drafting the release where none exists yet, so the maintainer publishes the draft with the changelog entry. The release notes say that the folder is served, not opened, with the one-line command that does it. The zip holds `app/` alone, since the licence and the project schema already ride inside it.

> *A technical file is kept for years after the last unit is placed on the market, and a citation of a software version is worth something only if the version can be produced. A tag is enough for a developer and not for a manufacturer or a reviewer, who wants a file to download. The zip is built by a workflow from the tag so no one can attach the wrong files, and the workflow is the one job with write access, scoped to a tag, which the security model records. The software is ES modules and a browser will not load them from disk, so the note is honest about serving the folder. A single-file build or a desktop wrapper would be a different piece of work and neither is in the stack. Settles #44.*

---

### D-136 Import from a project

`2026-10-31` `product`

Import from project stands beside Import from library, in the Edit menu, the context menu and the toolbar. It asks for a project file first, reads it through the gates a project passes, and opens the picker on that project alone, named in the head as the navigator labels a project and standing as the one root row with the project's icon, its tree as the project is filed, root folders and root entities alike. The row previews the project's own tabs, so the revision taken from can be read, and never travels, as a catalogue never does. Picking and importing are what they are for a catalogue. The project lives in memory for the pane alone, goes when the pane closes, and nothing of it is stored. The picker's head holds its title, the count of what is picked, silent while nothing is, and the two buttons. The tree's filter is a field across its top on the navigator's row, and the preview column opens on the highlighted row's own tabs in the same row, the label Nothing to preview standing there for a folder, a catalogue or nothing highlighted.

> *A user who enters a standard with its requirements wants it in the next project, and F-PER-002 said a library of the user's own is built as a project is, when that function comes. The word is project, as Open project says it and as a file holds one, so the entry, the head and the row say project and the file's name is said by the dialog alone. Projects of the user's own are expected to be the common source, so the way in is one click to the file dialog, not a pane and then a control. Two projects open at once was considered and left out, since the workspace, the history, the selection and the storage are one project's by design, and what the user wants is a copy across, which is an import. Storing the project for the visit was considered and left out, since a file on disk costs one dialog to pick again, stored means stated under the security model, and a stored copy goes stale. One pane with a source control, a source head, then a source tag, then the file as a catalogue beside the shipped ones, was built and read as words and modes for what are two entries. Two toolbar buttons rather than a menu button since both are frequent and Carbon gives a frequent action its own button. The count says what is picked, not what will be imported, as Carbon's batch action bar says what is selected and the button says what will happen. The preview took a head of its own for two rounds, the word Preview and then the editor's name line, and lost both, the first as ambiguous and the second as a third row naming what the tree row beside it already names. Save to file was renamed Save project with this change, so every entry names the project and the word file is the browser's alone. Settles #95.*

---

### D-137 Messages as a tab of the relationship pane

`2026-10-31` `product`

The messages are the third tab of the relationship pane, after Graph and List, named Messages with no count on it. The status bar's line still says how many there are and opens the tab. The tab is offered whatever is selected, where Graph and List stand down with no entity selected, and it carries no head of its own, no close and no Escape, since it is a view and not a mode. Graph or list is kept for the browser session as before, the Messages tab never.

> *The messages stood as a box over the relationship pane with a head, a count and a close, and a user working fast left it open and lost track of where the pane was. A box is a mode, and the pane had three states with only one of them named in its tab strip. A tab keeps the strip and says where you are. The messages are about relationships, the entities whose recorded relationships no longer match, so they belong in the relationship pane, and a panel of tabs for related views is the pattern tools use under an editor. The count stays off the tab because Carbon's tab carries a label alone, and the status bar already says it. How a pending mode shows, an edit, a picking, an import, is a question of its own and waits for its issue.*

---

### D-139 The views pane headed as every pane is

`2026-10-31` `product`

The views pane shows one view at a time under a head like every pane's, the view's name at the left and Close and Export at the right, Export the primary button and Close the ghost, with the view's sheets as a tab row beneath. The views are switched from the View menu alone. The contained tabs that named the three views in the head, the Save as Excel link and the close icon are gone.

> *The other modes put their title and their actions in a head and their parts in a tab row beneath, and the views pane was the one that put a switch in its head and its actions in the tab row's margin. One view at a time is how an export is used, opened, read, saved, closed, and the artefact tabs doubled the View menu with the one tab style the app used nowhere else. Close rather than Cancel since the view holds nothing to drop. Export rather than Save since the requirement calls them exportable views and Save is the project's word, and the format is unnamed while every export is Excel, the file saying .xlsx, with Export as Markdown to stand beside it should that return.*

---

### D-140 A pane a mode has made inert stands at the disabled strength

`2026-10-31` `product`

While a mode is open, each pane the mode has made inert shows its body at the disabled strength, a quarter of its ink, and the live panes stay at full. Under an edit the navigator and the relationship pane dim, under a picking the editor dims, and under the library, a drawing or a view nothing in sight is inert. The shell writes the open mode onto the workspace and the stylesheet reads it. Heads and toolbars are left as they are, their buttons disabling themselves already.

> *A user working fast under an edit clicked a tree row that did not answer, since the tree and the relationship pane looked as they always do while the mode had frozen them. The quarter is the strength the app already uses for not now, a row the picking cannot take, a graph node not pending, a receded list row, and it is Carbon's disabled strength, so a frozen pane joins a word the app has rather than adding one. Carbon's batch action bar, the head filled brand blue, was built and taken out as screamy, the interactive edge on the head was built and taken out, and a half strength, a hue over the app and the layer step were mocked up and not taken, the half because Carbon has no such value and the others because they read as layout rather than state. The rule is per pane, live or inert in the open mode, so a mode that needs two panes keeps both at full.*

---

### D-141 Cancel and Close as secondary buttons beside the primary

`2026-10-31` `product`

In a pane's head, Cancel and Close are Carbon's secondary button, filled gray, standing against the primary with no gap, as a modal's footer has them. The icon-only actions in a head, the filter, the collapse chevron and the edit pencil, stay ghost buttons.

> *The heads held Cancel as a ghost button beside a filled primary, and a pending mode read as one button. Carbon pairs a primary action with a secondary one, filled, and keeps ghost for an action that stands alone or in a toolbar. The pair gives the head of a pending mode its weight without colour on the head itself, which the batch action bar had tried and lost.*

---

### D-142 The relationship tabs always offered, the head's buttons filling the row

`2026-10-31` `product`

Graph, List and Messages are offered whatever is selected. With no entity selected Graph and List show the empty state, Nothing selected, and only the filter stands down. In a pane's head the filled buttons fill the row's height, touch each other and sit flush with the edge, as the icon buttons do.

> *With the project row selected the head showed Graph at full strength as the selected tab, List greyed as disabled and Messages live, three states for two tabs. Disabled is Carbon's word for content that is not there, and the content is there, an empty state the body already shows, so the tabs stay live. The filled buttons stood a pixel short of the row with air before the edge, a margin the ghost buttons once needed, where Carbon's footer buttons fill their row and touch.*

---

### D-143 The navigator as a side panel on the layer

`2026-10-31` `product`

The navigator stands on the layer as one surface, toolbar, filter and tree alike, against the editor and the relationship pane on the background, and the two splitter bars that part the panes are painted in the subtle border. This is the side panel of Carbon for IBM Products, a panel on layer 01 with a subtle border on the edge facing the content and no shadow when it is part of the layout. Nothing else changes.

> *Two users read the three panes as one, the navigator's toolbar and the editor's head running across the top as one bar with a hairline through it, since the dividers were the splitters painted in the layer colour. Carbon's core shell puts its navigation on the page background with nothing between, and its tree view page places a tree in page content, so the navigator is a side panel in Carbon's terms and the product layer's side panel is the pattern. Tried and not taken the same day: the strong border on the splitters, read as aggressive, the navigator and the relationship pane both on the layer, read as unbalanced, the navigator stepped twice with its rows a layer further, Carbon's inline Gray 100 panel, which changes the light theme's character, and tiles with gaps, a dashboard pattern spending width on a shell that is dragged, not scrolled.*

---

### D-144 The relationship list as one table, and one line colour in the view tables

`2026-10-31` `product`

The relationship pane's list is one table at the top of the pane under the tabs, the outgoing rows then the incoming, every column sortable, Source and Target by the far end. The two folds that headed Outgoing and Incoming are gone. In the view tables every line is the subtle border.

> *A fold reading Outgoing with a count stood over a table head, two heads stacked and the table a row down, and the fold said what every row says, the subject in Source on an outgoing row and in Target on an incoming one. Tabs for the two directions were considered and left out, since the list's worth is both directions of one entity in one look, and a direction column was left out as a fourth column saying what the first and third say. The view tables parted their heads from their rows with three line colours, where Carbon's data table uses the subtle border alone and parts its head by its fill, so in dark the line between the band and the column names is the head's own colour, as Carbon's head has it.*

---

### D-145 A table in a pane keeps the width its content needs

`2026-10-31` `product`

The tables in the panes have two rules by what they hold. The relationship list and the messages give each column the width its widest value needs, every cell on one line and never broken, the last column taking what is left, and the pane scrolls sideways when it is narrower than the table, the head staying in view. The runs and the revisions, the tables inside the editor, give each column a width by what it is expected to hold, the mark 7 ems, the number 3, a date or a choice 9, a name 14 on as many lines as it has, and the last column the rest, every column but the last standing still as the window moves, and when a pane is narrower than the fixed columns they give way together and wrap rather than scroll. The drag handles on the list's and the messages' columns are gone, with the module that kept their widths for the session. The views keep their own tables until their round.

> *The list and the messages had columns in percentages of the pane, so a narrow pane broke an identifier over two lines and a wide one spread the columns thin, and the handles moved percentages. Carbon's rule is that a data table is given room to show its data without truncation, and its own table does not shrink its cells, so in a container too narrow it scrolls. Fixed pixel widths with an ellipsis were considered and left out, since Carbon truncates only a column title, never a cell. The handles went with the percentages, there being nothing to adjust once a column fits its content. The editor's tables took the panes' content rule for an hour and lost it, since a name column sized by its longest value made By wider than Author for no reason a reader could see, and the two tables are meant to read as one layout, the runs' number and result the only columns the revisions lack. A floor on the last column was tried and taken out, since it binds only when honouring it means a scroll.*

---

### D-146 The navigator folded to a rail by its chevron

`2026-10-31` `product`

A chevron at the end of the navigator toolbar folds the navigator to a rail one button wide, the chevron alone in it pointing the other way, and opens it again, the column taking the width while it is folded. The splitter beside the navigator snaps it closed when dragged past half its floor and open again past the same point, as the relationship pane's does. The strip the navigator folded to before, its toolbar stood on end with a magnifier, is gone, and so is the toggle that stood for a day in the shell bar. The relationship pane keeps its chevron, folding to a bar holding the chevron alone and opening again from it. Undo and redo take the toolbar places of Move up and Move down, after the imports and before Delete, and in the Edit menu the same place, Move up and Move down staying in the menus, the keys and dragging. Undo and redo leave the shell bar, and so does the metamodel button, the Help menu holding the metamodel. An action on the selection shows the navigator where it stood hidden, as it opens the folders above the selection, so nothing acts on a row out of view.

> *The user found the strip a use case nobody has, since every button in it acted on a row the fold had just hidden. A toggle in the shell bar was tried in its place, as Carbon's shell opens its side navigation from a header button, and then a second toggle for the relationship pane, but Carbon hides that header button at desktop widths and has no control for a content pane at all, so neither toggle was Carbon's, and the user found the chevron on the pane the friendlier control, in reach where it acts. The relationship pane's floor is one graph row with its strip and its ceiling every row a side can hold, ten with their strips, the default three rows between them, and the editor's floor is its head and its tab bar. The editor's form and the relationship graph are both 904 wide at every window size, three cards and two gaps, so the fields, the runs and the revisions tables never squeeze, and each scrolls inside its pane when the column is narrower, the heads staying put. The column's floor is its widest head, and only under the heads does the window itself scroll. The panes are laid out as VS Code's split view lays its views out, one engine for every row. Every pane has an explicit size. A sash drag takes room from the pane beside it, and when that pane is at its floor, from the next one along, on both sides of the sash, replayed from the sizes at the drag's start so that coming back restores them. A change in the window goes first to the pane that takes it, the column or the preview across and the editor down, then cascades from the last pane backwards, each to its floor. Nothing springs back to a size from before. With the library open its tree and preview join the row with the navigator, so the library's sash folds the tree and then the navigator one way, and the navigator's sash folds the tree and stops at the preview's floor the other. At 1280 by 720, the size the user designs for, the navigator stands open and the graph shows whole. Opening the library or starting a picking opens a folded navigator at its floor, and a picking opens a folded relationship pane, and both stay open when the mode ends, the navigator at whatever width it then has and the relationship pane at its default where the picking opened it and at the height it had where it was open, since the mode's opening is the user's and a mode leaves no pane folded behind it. The navigator does not fold while the library is open, since the selection is where the import is filed. Neither pane folds while picking, since the navigator is where the candidates are and the relationship head is where Done and Cancel are, so the navigator's chevron is disabled and the relationship head has none until the picking ends, and the relationship pane takes its ceiling with its splitter locked, the picks needing the room, the dragged height returning when the picking ends. Each fold leaves only the way back, the navigator's rail and the relationship pane's bar holding the chevron alone, since the user's picture of a folded pane is a workspace set aside, and the navigator's buttons on end were the strip nobody used. Undo and redo change what is on the page, which Carbon keeps out of the header, and they took the two toolbar places of Move up and Move down, which the user never reached for with the keys and dragging there. History stands where the moves stood, before Delete, in the toolbar and the Edit menu alike, the user's choice over first in the toolbar. Amends D-062.*

---

### D-147 A record reviewed event by event

`2026-11-01` `product`

A record out of step with what is related is read as events, one per protective measure added or removed since the last review, a measure deleted reading as removed. Each event is one row in Messages, one inline notification under the tab the judgement stands on, and one mark. The row, the notification and the measure's tag say the same thing in one pattern, the identifier and what happened, "PRM-008 was removed since the last review.", the tag's tooltip the fragment "Removed since the last review." Marking an event reviewed writes that one identifier into the record or strikes it out, in an edit into the draft and in view as one undoable change, so the record matches again when every event is marked. A notification and a tag wear the event's kind, information in blue for a measure added and error in red for one removed, the glyph each kind carries in Carbon's notification, and a measure whose own attributes changed since the review is to be the warning kind in yellow once the record can tell.

> *One message per record asked the user to wave through every event at once, so a reviewer who had looked at a measure removed could not say so without also passing one added they had not looked at. The record holds identifiers, and writing one in or striking one out is the whole of a review, so the events need nothing the file does not carry. The sentence was tried as a count, "1 protective measure was added and 2 were removed", and as one summary, "The protective measures changed", before one sentence per event gave the table, the notification and the tag one pattern. A deleted measure reads as removed since to the reader the fact is the same, the measure no longer protects, and its tag merely has nowhere to open. Carbon has kinds and colours for three events and says nothing about which event is which, so the mapping is ours, each colour for one event and the circle glyphs of the notification kinds, not the triangle, which is the hazard's own glyph. A hover that lit a tag and its notification together was asked about and left out, since Carbon's inline notification has no hover state and a glow would promise a click. A measure changed in its attributes is not detected yet, since the record holds no digest of what each measure said, and a digest in an attribute beside the record is attribute content under F-PER-010, needing no new schema version, where the revisions table did, having struck five keys for one. Amends D-088.*

---

### D-148 A measure's change told by a digest beside the record

`2026-11-01` `product`

A record of protective measures carries, under its key with Digest appended, a digest of each named measure's attributes as they stood at the review, eight hex characters of a 32-bit FNV-1a hash over the keys and values in key order. A measure still related whose digest no longer matches is the event changed, the warning kind in yellow with the warning circle, "PRM-008 was changed since the last review." Marking it reviewed takes the digest the measure has now. The digests are written whenever the record is, on a save of the rating or Eliminated and on each review. A project opens with a baseline, every written record lacking a digest for a measure it names gets that measure's digest as it stands, on opening a file, loading the example and restoring a session, before the model enters the store and outside the undo history, and a digest already written is left alone. The status bar counts the messages, "3 messages", and a measure's tag, in the entity in view and in the Concerns column, is Carbon's operational tag, selecting the measure on click, a deleted measure's tag excepted.

> *The record held identifiers only, so a measure rewritten after the review left the judgement standing on changed ground with nothing said, which the user found on the example at once. A digest is the smallest fact that tells a change without copying the measure, and it is written by the software at the review as the identifiers are, so it stands with them under N-SEC-005. A new key beside the record is attribute content under F-PER-010, so the schema version stays where it is, the record's own format is untouched and older software keeps the key unread. The first design left a record without digests silent, as a version 1 file's honest state, and the user's test showed that the reader of an old project expects the same as the reader of a new one, so the baseline reads the measures as they stand on opening as the reviewed state, the only reading there is, and nothing is lost by it. The baseline is applied where the hidden-content clearing is and not at the file gate, since a load followed by a save must write the same file. The status bar counted entities by type when a message was an entity, and counts messages now that a message is an event. The tags became operational because the message names a measure the reader wants to open, and Carbon has the tag that does that. Amends D-147.*

---

### D-149 The version speaks for structure, a new attribute key is content

`2026-11-01` `architecture`

A new attribute key written beside existing ones, under a definition the software knows, is attribute content under F-PER-010 and raises no schema version. The version is raised for a change to the file's structure, and a key removed or renamed counts as one, since a file's meaning then depends on the version that reads it.

> *D-052 reads "any change to what the software writes", and taken literally that would have raised the version for the digests beside a record. Its rationale is strict validation refusing a field the schema does not name, which does not reach attributes, validated loosely within a version by F-PER-010 and kept unread by older software. The revisions table raised the version because it struck five keys for one, so an older file opened without the migration lost its revision, where a digest absent from an older file is read as none and a digest in a newer file is kept unread. The requirement F-PER-008 already says the version speaks for structure alone, and the log should not read as saying more. Amends D-052.*

---

### D-150 The Messages tab kept for the session

`2026-11-01` `product`

The relationship pane's tab is kept for the browser session whichever of the three it is, Messages as Graph and List.

> *D-137 kept Graph or List and never Messages, from the days the messages were a box over the pane. As a tab it is a place like the other two, and a reader working through the list who reloads expects to land where they were. The list itself is still derived and never stored, only which tab stands open. Amends D-137.*

---

### D-151 The rating's face without the status colours

`2026-11-01` `graphical`

What a rating comes to is a bold tag with no colour, and a parameter with a rationale is not underlined, its tooltip still carrying the reasoning. The record's tags stay the one place a status colour stands in a form. On a form row, two half cells end on one hairline, the value taking the row's height and the tags keeping to its top.

> *The traffic-light dots made every rated cell shout, and three colours for a judgement the software does not make read as the software judging. The outcome is the one tag a reader looks for, so bold alone sets it apart. The underline was barely visible and said less than the tooltip's note. The half cells stretched already, the grid does that, but the value box inside did not, so a wrapped list of tags beside a short choice left two hairlines at two heights. Carbon says nothing of equal heights across a form row, so the choice is ours, and the hairlines are what the eye lines up. Amends D-098.*

---

### D-152 Buttons named by Carbon's rule

`2026-11-01` `graphical`

A labelled button's label is a verb and its noun, Edit entity, Create diagram, Delete diagram, with Add and Delete standing alone where the noun is the table's row, Add row in its accessible name. A button with an icon carries the icon after the label, in a pane's head, under a diagram or a table, on the landing and in an empty state alike, and a menu entry carries its icon before the label. A labelled button has no tooltip, an icon-only button has its label as one. A labelled ghost button's text is the link colour, and in a pane's head the text colour, so the head's one action weighs as its icon buttons do.

> *The buttons had been named one by one, Edit, Create, Add, some with tooltips repeating the label, the landing's three with the icon first from before any rule. Carbon's button guidance says a label is a verb with its object, that an icon sits to the right of a label, and that a tooltip belongs to an icon-only button since the label is the tooltip's job. Carbon's menu puts the icon first in a fixed column so the labels align, which is why the two orders are both Carbon's. Blue on the editor's Edit read as a primary action standing alone, so the head's ghost label takes the text colour, where the ghost labels under a diagram or a table keep the link colour Carbon gives a ghost button.*

---

### D-153 The shortcuts and the metamodel from Help

`2026-11-01` `product`

Help holds About, Shortcuts and Metamodel. Shortcuts opens a dialog of About's width with one accordion item per place of `specs/shortcuts.md`, in its order and closed at first, each a table of what a key does and then the key as the reader's platform writes it, right-aligned in mono in one column across every item open. The document holds a key once per meaning, Everywhere saying what a key does in every place and a place listing a key only where it does something else, and a test holds the dialog to the document row for row. The accordion item is one builder, About's and this dialog's. Metamodel opens the diagram in the workspace as a view does, the theme's export fitted to the pane on a stage carrying the ground the image was exported on, zoomed by the wheel about the pointer, by plus and minus and by Zoom in and Zoom out in the head, fitted by 0 and by Fit, panned by dragging and the arrows, and closed by Close or by Escape once no menu or dialog has taken it. It needs no project, and a reload closes it. It is the sixth mode. Under it every action but the help surface stands down, the views among them, and under a view or any other mode the Metamodel entry stands down, so a mode is left by its own buttons or Escape alone, and the open metamodel's entry carries the check mark an open view's carries.

> *The shortcuts were a document the user never saw, and the metamodel opened as a bare image in another tab, where it could not be zoomed in place and did not follow the theme. Carbon has no shortcuts panel and no image viewer, so both are ours from Carbon's parts, the accordion, the data table and the zoom icons. The dialog's shape follows the practice every shortcuts reference shares, a global section and one per context, the action first and the key where the eye looks it up, a key never restated where it means the same. One column by platform rather than two tabs, since the browser says which keyboard it has and the menus already show the keys that way. The metamodel first opened over the workspace without being a mode, so the Edit menu acted on rows nobody could see and a view could open beneath it unseen, which the walkthrough of this log against D-120 caught. Standing the views down under it, rather than swapping, keeps the rule that a mode is left by its own buttons. The first Escape went to the stage and closed the pane under an open menu, so it moved to the page's chain after the overlay's, where the edit's and the picking's Escape already stand. The stage's ground is read from the image's corner pixel, so the diagram has no edge in either theme. A view survives a reload, D-142, and the metamodel was first kept the same way, but the user's reading is that a reload returns to the work and the diagram is a look aside, so it closes. Amends D-120.*

---

### D-154 The schema named for what it is

`2026-11-01` `repository`

The project file's schema is `specs/schema.json`, served beside the software as `schema.json` and linked from About. The file's format field and the schema's version are untouched.

> *The schema was named project.schema.json when a library was to have a schema of its own. The library is read as a project file, valid against the same schema (F-PER-002), so the prefix named one of the two things the file covers and the name is now the thing itself. The served address changes with it, and the link in the beta.2 About dies, since one name for one thing is worth more than a second copy kept for a release.*

---

### D-155 The graph and the form widened for the longest label

`2026-11-01` `graphical`

The graph is three cards of 224 and two gaps of 192, 1056 wide, the neighbour stub 128, and the editor's form and the library preview take the same width. A caption runs to 27 characters. At 1280 by 720 with the navigator open the graph scrolls sideways by about 120 pixels.

> *The fit to 1280 took the gap to 140 and the stub to 104, and the longest relationship label, "harmonised under", is 104 pixels at the graph's type size, so it touched the bend on one side and the neighbour's box on the other. The user chose room for the label over the whole graph showing at 1280, since a label over a dogleg is read every day and the extra width is a scroll or a folded navigator. The form follows the graph as D-146 has it, so the two panes' content still ends on one line. Amends D-146.*

---

### D-156 The page's floor follows the folds

`2026-11-01` `product`

The body's least width and height are the panes' floors as they stand, set by the shell whenever the row across or the column changes: a folded navigator takes its rail's 32 off the width, a folded relationship pane takes its head's 33 off the height. A window under the floors scrolls the page as before.

> *The body held the floors of the open panes as fixed numbers, 999 by 324, so in a window narrower than that the page scrolled, and folding the navigator to give the heads room changed nothing, the Edit button and the relationship head's buttons staying off the right edge. The engine already knows the floors as they stand and sets them on the workspace, so the shell mirrors them on the body, and the page is as wide as the panes need and no wider. Amends D-146.*

---

### D-157 The requirement types are the EARS patterns

`2026-11-01` `product`

A system requirement's Pattern, under the key type, is the EARS pattern it is written in, Ubiquitous, State driven, Event driven, Optional feature, Unwanted behaviour or Complex, as Mavin's site names them. While a requirement is edited, Carbon's helper text under the Requirement field reads the chosen pattern's form, "While <precondition(s)>, the <system name> shall <system response>", and follows the pattern as it changes. The five SEBoK categories and the field's old name, Type, go. A file holding one keeps it as written, the select shows it marked as not an option until a pattern is chosen, and the migration from version 1 names each requirement to choose for, under F-PER-009, version 2 being unreleased so the change rides in it.

> *The categories said what a requirement was about, where the pattern says how it is written, and the requirements document already writes its own in EARS and tags each with its pattern, so the software now follows the document. Helper text rather than a placeholder, since Carbon keeps a placeholder for an example that may vanish and the helper for guidance that stays while the sentence is written. The migration maps nothing, a category saying nothing about a pattern, and states instead. Amends D-134 on what the version 1 migration says.*

---

### D-158 Tabs that overflow scroll by their chevrons

`2026-11-01` `graphical`

A tab bar wider than its row scrolls, showing no scrollbar, with a chevron button lying over each end while tabs lie hidden that side, so the bar keeps one width as they come and go, a press bringing the next hidden tab on its side fully into view and a hold scrolling the tabs at five pixels a frame until released, as Carbon's tabs overflow. An up-and-down wheel scrolls a bar that holds hidden tabs sideways at once, as VS Code's tab bar does, a sideways swipe left to the browser; a slide gives way the moment the bar is moved by hand, and with the system asking for less motion a press jumps rather than slides. Carbon says nothing of the wheel, so that rule is ours. A chevron is Carbon's 40 pixels wide on the bar's ground, the glyph in the primary icon colour, with Carbon's 8-pixel fade at its inner edge. Every tab bar is a tab list the arrow keys, Home and End walk, the view's section tabs among them. The entity tabs in the editor and the library preview and the section tabs of a view stand in such a strip. The arrow keys walk the tabs as before and bring the chosen one into view.

> *The model workbook has a section per entity type, twenty tabs that no window shows at once, and a tab past the edge could be reached by the keys alone. Carbon's answer to overflowing tabs is the scrolling bar with its two chevrons, not a menu of the rest, so that is what the bars got, one builder for the three. The chevrons come and go with the window, so a bar that fits shows nothing new.*

---

### D-159 The model workbook's sheets

`2026-11-01` `product`

The model workbook is the project as field and value without its revisions, the revisions as a sheet of their own, the messages, the relationships, each end as identifier, designation and title under Source and Target with the label between under Relationship, the column named Label as the metamodel names the arrow's text, then a tab per entity type in metamodel order, the verification results as a sheet of their own right after the system verifications, the verification's identifier and the run's number before each run's columns. A type's tab is the identifier under the type's first tab, every attribute under its tab's name but a table attribute, and a Diagram column reading Yes where one is held. No tab says where an entity is filed, and no tab carries a column per relationship label. Every column stands in a group, so each head carries the bands and the rules the risk assessment report has. The tables of every view are static, every column at a fixed width by what it is expected to hold, the same kind the same width in every view: a revision's mark 7 ems, a number 5, an identifier, a date or a list of identifiers 9, a designation 10, a reference of the legislative framework 15, a choice, a rating or a result 12, a short text or an author 14, a link 20, a title 22, prose, a requirement, a rationale, a description, guidance or notes, 34, the one value column of the project's sheet 44, and a diagram's picture 64, its height held to the editor's 480 pixels. A longer value wraps inside its column, a link is cut at its edge, and only a header longer than its width widens a column. A record of entities stands in the workbook as identifiers, as every other reference there does. A type's columns follow the editor's order, the Diagram column standing where the Diagram tab does, before the notes. The Diagram and the Notes columns every type ends with stand under one group, Annotations. A column grouped under its own name names its group above and itself below like every other column, so no head cell spans the head rows and the last head row can hold an Excel table. A rating stands as its parameters, each with its rationale beside it, and what it comes to, under the method in force, under its tab's name like every other column, the column names saying which estimation. Every value stands as it is stored, a rating's parameter as its value and not the code the report shows, a rationale whenever one is held, a text with its blank lines. The messages stand on a sheet of their own after the revisions, the project's open review items before the model's sheets, one row per message as the Messages tab has them, since a reader of the workbook cannot work them out from the other sheets. The project, the revisions and the messages carry the tab's name over their columns, the relationships their two ends and the label, so every sheet has two head rows and carries its own name. The verification results carry the tabs their columns come from above them, the identifier under Verification and the run under Result, as a type's sheet does. The diagrams stand on no tab of their own: where the model holds a drawing, Export saves one zip holding the workbook and a diagrams folder with each drawing as stored, named by its identifier, diagrams/SAF-001.svg, and the Diagram column names that file. A model with no drawing saves the workbook alone. A record written with a rating stands just before it, so the protective measures part the initial estimation from the residual one, a flow the editor's tab leaves to its order. A table the editor numbers, the runs, keeps its number in the workbook and in the specification's results. The table is as wide as its columns and no wider, so a short table ends before the pane's edge and a long one scrolls past it, and nothing is reshaped by the window. Every column of every table sorts, ascending, descending and off, each header holding the arrow's room from the start so sorting widens nothing. The sheets take the same widths, each kind's characters derived from its ems at seven pixels a character, so a sheet's columns stand as wide as the view's and text wraps at about the same place.

> *A table in a cell, the revisions a line each in the project sheet and the runs in the verifications tab, is unreadable as a table and unusable in Excel, so a table attribute gets a sheet. Where an entity is filed was written on every row against F-WSP-006, whose rationale has folders as filing and not model content, appearing in no view or export, and the file keeps the filing. The relationship columns repeated what the relationships sheet holds and made a tab fifteen columns wide, and a reader filtering that sheet by an identifier gets the same follow-through, the prefix naming the far type. The diagram cannot travel in a workbook, and a column saying one exists keeps nothing omitted, which was the point of the export. The identifier and the relationship columns stood in no group, so those tables had no band row and no rules where the risk assessment report has both, and one head for every table is what the user asked for. Diagram over Diagram and Notes over Notes repeated a word on every type's tab, and the two tabs every type ends with read as one part under one name. A name standing once down both head rows blocked a table on the last head row, since Excel makes no table over merged cells. The runs are a system verification's own content carried over to a second sheet, so they stand beside the system verifications, named and headed by the tab they come from in the editor, the name the safety function specification's Results sheet already uses. The relationships stood after the type tabs, twenty tabs along and past the chevrons, so they stand with the other sheets of the whole model at the front and the type tabs run as one block. A sheet with one head row carried its name on its tab alone, so copied into another workbook or printed it lost its name, which is why the sheets whose columns come from no editor tab carry the tab's name instead. A Diagrams tab listed each drawing's entity and file with the picture beside, and was taken out once every type sheet named the file, since the list repeated those columns and the picture is what the workbook cannot carry. A relationship as three identifiers was unreadable without the type sheets open beside it, and the relationship pane's own list already heads its columns Source, Relationship and Target. Amends D-133 and D-145.*

---

### D-160 A reload closes every mode over the workspace

`2026-11-01` `product`

A reload closes a view and the metamodel alike and lands in the workspace, the selection, the tree and the panes as they were. Neither is kept for the session.

> *The software kept the open view and its tab for the session, so a reload landed back in the report, while the metamodel closed on a reload by D-153, whose rationale cited D-142 for the view's rule, which says nothing of reloads. The user's reading is that a reload returns to the work, and a view or the diagram is a document looked at, not work left half done, so both close. F-SES-001 asks for the working state, which the selection, the tree and the panes are and a view is not. An earlier build's entry in the session is cleared on start, so it opens nothing. Amends D-064 and D-153.*

---

### D-161 The messages corner stands down under a mode

`2026-11-01` `product`

The messages in the status bar's corner are live only while no mode is open. Under an edit, a picking, the library, the diagram editor, a view or the metamodel the corner stands at the disabled strength, its count and glyphs still read, and opens nothing.

> *The corner opened the Messages tab from anywhere, closing a view or the metamodel on the way, so a click on it left a mode by a door that was not the mode's own. Under an edit the relationship pane is inert and under a picking it is held for the picks, so the tab could not be used there either. Every other action already stands down under a mode, and the corner now follows the same rule, still saying that messages wait. Amends D-120.*

---

### D-162 Every exported sheet ruled by a thin grid

`2026-11-01` `product`

Every cell of every sheet the software writes, head and body, carries a thin border on all four sides, so the risk assessment report, the safety function specification's register and the model workbook open ruled as a table, a merged head block outlined as one. Excel's own gridlines are off on every sheet, so the table's grid is the only one and the cells around it stand plain. The heads stay bold and merged.

> *D-105 left the borders out so the user would set their own, and Excel's gridlines stood in for them on screen. Those gridlines are a view setting, gone in print, in a PDF and in other readers, so a sheet passed on read as loose text. A grid is what every reader of a register expects and what no one takes out, the test D-105 itself set for what stays. Amends D-105.*

---

### D-163 The head rows of an exported sheet on Carbon's gray 20

`2026-11-01` `graphical`

The head rows of every sheet the software writes, band, group and column names, stand on Carbon's gray 20, #E0E0E0, the layer accent the views' heads stand on in the light theme. The body rows carry no fill.

> *D-106 left the heads unfilled since colour is a choice about looks the user makes. A light head fill is the one that marks where the head ends and the data begins, the reason Carbon gives its table head the layer accent, and it keeps a sheet looking like the view it came from. Stripes on the body were left out, since a sort or a filter in Excel scrambles them, and the grid already parts the rows. Amends D-106.*

---

### D-164 The risk assessment

`2026-11-01` `product`

The view is named the risk assessment, as its requirement is. It opens with the project and its revisions as the model workbook has them, then every accident scenario on one tab, Accident scenarios. The tab per phase and the tab of scenarios with no phase are gone. A row holds the scenario's identifier, designation and title apart, its hazardous event and potential consequence, then under Hazardous situation the single hazards, system actors and system tasks related to it and the system phases those tasks occur during, the initial risk estimation, under Risk reduction the protective measures reducing its risk and the safety functions realising them, the residual risk estimation, and the conclusion. A related list is one column named by its type, each entity a line of its identifier and its label, the designation in brackets and the title, as the software labels an entity everywhere. On the page each entity leads to the editor and a long label wraps under itself. A list column is as wide as prose. The view saves whole from any tab.

> *A list's identifiers, designations and titles stood in three columns, a line each, in step only while no title wrapped. A long title pushed every line below it down, and a reader matched a measure to the wrong title. One line per entity keeps an identifier with its label whatever wraps. A list cell already held several identifiers, so one value per cell never held for a list, and a filter on a cell containing PRM-002 still finds the row. The scenario's own identifier, designation and title stay apart, single values a reader sorts and filters on. A hazardous situation is ISO 12100's term for a person exposed to a hazard, which the hazards, actors, tasks and phases describe together. Risk reduction is the process the protective measures and the safety functions serve, the name a measure's Step already uses, where risk-reducing measures would be a second name for protective measures. The tabs per phase repeated rows the first tab held, and a phase column gives the same in one table a reader filters. Report in the name was a second word for the document the regulation calls the risk assessment. The project and its revisions tell a reader of the file whose assessment it is and at which revision. Amends D-126 and D-131.*

---

### D-165 A column's name wraps inside its width

`2026-11-01` `graphical`

A column's name in the head wraps inside the column's width, on the page and in the sheets, and never widens it, so every column of a kind stands at its kind's width in every view. A revision's mark takes 8 ems, the room its one-word name needs beside the sort arrow. The field column of the project's sheet takes the width of a short text, as every column of that kind does.

> *A header longer than its column widened it, so the identifier columns of one table stood between 126 and 167 pixels and the designation columns between 140 and 183, with 33 columns across the views off their kind's width. Columns of one kind at one width read as one kind, and a name on two lines costs a head row's height and nothing more. A word cannot wrap, so a kind is as wide as its longest one-word name needs. The field column kept an older width for tables of fields, 28 characters, where its sheet gave it the text width. Amends D-159.*

---

### D-166 Floors from the controls that cannot give way

`2026-11-02` `product`

A pane's floor is the least its controls need once every part that can give way has given way. Content never sets a floor, and neither does a tab row, which scrolls. The column's floor is 377, the relationship head while picking with the filter open. The library tree's is 200, and the preview's is 209, the widest tab between its two chevrons. The navigator keeps its whole toolbar at 341 and folds to give room. The relationship pane's Graph, List and Messages stand in a scrolling strip, as every tab row does. In a short head the type name goes whole rather than ending in an ellipsis, the identifier keeps to one line, and the name carries the whole as its tooltip while anything is cut or hidden. While picking, the count goes in a short head and the open filter narrows to 80.

> *Each floor was measured from its head at its widest, so a rare state, picking with the filter open, held the column at 657 in every state. The preview held 594 for a tab row that already scrolled. A window under 999 lost room it did not need, since the content scrolls inside its pane anyway. The review of 2 November 2026 read Carbon, VS Code, four other design systems and WCAG 2.2 on the question. Carbon scrolls tabs rather than shortening them, keeps the chosen tab in view, never shortens a label, and shows the whole of truncated text in a browser tooltip. So the type name goes whole, the name shows its whole on hover, and a strip is never narrower than its widest tab between two chevrons. Every source would move the navigator's buttons into an overflow menu to let it narrow. The navigator keeps them, since under 200 pixels its tree shows too little to work in and folding it is one click. Amends D-146, D-156 and D-158.*

---

### D-167 The workspace scrolls under the floors

`2026-11-02` `product`

The panes' floors stand on the row across inside the workspace, not on the body. The page is the window and never scrolls. A window under the floors scrolls the workspace, and the shell bar and the status bar keep the window's width. A view, the metamodel and the diagram editor take the workspace as it stands and hold none of the floors of the panes they cover. Each holds its own head's least instead, 380 for a view, 286 for the metamodel and 235 for the diagram editor, whose title names an entity and so shortens with the whole on hover.

> *The body's overflow was hidden, and the browser hands a hidden body's overflow to the window, so a window under the floors was cut at its edge and no wheel, trackpad or scrollbar reached the rest. Only a script could scroll it, which is how the drive passed. The theme button, Edit entity, the library's Import and a view's Export went out of reach. At 400% zoom a 1280 pixel screen is 320 CSS pixels wide, so the software failed WCAG 2.2's Reflow and with it N-ACC-001. The review of 2 November 2026 found VS Code clipping each row of its parts and scrolling it, and Carbon letting panels push content past the browser's edge. No source shrinks a pane below its least size. Reflow allows two-dimensional scrolling for interfaces that keep toolbars in view while content is worked on, which is what the panes are. F-APP-001 says the workspace scrolls, and now it does. Amends D-156.*

---

### D-168 The shell bar gives way as the window narrows

`2026-11-02` `graphical`

While its parts do not fit the window, the shell bar gives way in order, measured on every change of the window. Unsaved changes shows its icon alone first. Then the four menus stand behind one menu button at the bar's left edge, before the wordmark, as Carbon's header menu button stands. The button opens a menu naming File, Edit, View and Help, and each opens its own menu in the same place, the arrow keys walking them as on the bar. Then the Beta tag goes, About naming the phase. The wordmark and the theme button never change. The status bar's count of the model goes whole while the bar is short, the selection ends in an ellipsis with the whole on hover, and the messages stay whole. The glyph is Carbon's `menu`. The bars fit at 320 pixels.

> *Carbon collapses a header's menus behind a menu button in a narrow window and never hides the header name or the global actions. VS Code folds its menus into a More menu and keeps its title. The review of 2 November 2026 read both. Unsaved changes goes to its icon first, since a 48 pixel icon button is Carbon's own form for a header action. Carbon's collapsed menus open in a side panel and VS Code's in submenus. The menu naming the four is ours, since it reuses the four menus as they are, needs no new kind of menu, and fits at 320 pixels where a submenu would have no room beside it. The steps are measured rather than set at fixed widths, so they hold with Unsaved changes shown or not. The count is no name, so it goes whole rather than ending in an ellipsis, and WCAG 2.2's Reflow asks for the bars to work at 320 pixels.*

---

### D-169 Dialogs on Carbon's layers

`2026-11-02` `graphical`

A dialog stands on the layer, its text in the primary colour at body-01. Its body stands one layer up, the layer, accent, hover, active and subtle border tokens taking the second layer's values inside it, so a field in a dialog is $field-02, white in White and gray-80 in g100. A dialog's buttons are 64 pixels tall with the label at the top left, 14 pixels from the top and 16 in.

> *The dialog stood on the page's background with its text in the secondary colour, so in White a white dialog over a white editor parted from it by the overlay alone, and About and Delete read washed out. Carbon puts its modal on $layer and wraps the modal's content in a Layer one level up, which remaps the layer tokens to the second set, and the stylesheet's tokens are custom properties that remap the same way. Carbon's modal footer buttons set the label at the top left on the baseline, padded 14 pixels above and 32 below. A review of the software against Carbon on 2 November 2026 found all three.*

---

### D-170 The menu bar as Carbon's header navigation

`2026-11-03` `graphical`

File, Edit, View and Help rest in g100's secondary text and stand in its primary text on hover, while pressed and while their menu is open. A 1-pixel rule 24 pixels tall in the shell's border colour stands before them, 32 pixels after the wordmark and 8 before File, and goes with them when they stand behind the menu button. The items carry no letter spacing.

> *The four menus rested in the primary text, as strong as the wordmark, so the bar read as a row of equal words. Carbon's header items rest in $text-secondary and come to $text-primary on hover and when current, with the divider before the navigation after the header name's 32-pixel padding, and the header uses one border token for its bottom rule and the divider. Carbon documents navigation in the header and not a menu bar of commands, so the bar takes the look of Carbon's header navigation and keeps its own menus and keys.*

---

### D-171 The tree's selection and the select's chevron as Carbon has them

`2026-11-03` `graphical`

A selected row in the navigator stands on the selected layer with a 4-pixel marker in the interactive blue and keeps its label at its own weight. A select and a multiselect field place the chevron 16 pixels from the end and pad 48 pixels before it.

> *The selected row was set in 600, and only Plex Mono Regular is vendored, so the browser drew a false bold for the identifier beside the real SemiBold title. Carbon's tree sets no weight on a selection, so dropping the bold ends the false one too, with no font added. Carbon's active node marker is 4 pixels of $interactive, where the row had 3, the width of a notification's edge. Carbon's select places its chevron at $spacing-05 and pads $spacing-09 before it, where the field had 12 and 40. The stylesheet's comment had called the bold and the 3 pixels Carbon's, and now says what Carbon does.*

---

### D-172 The dark theme's borders and hover at Carbon's current values

`2026-11-03` `graphical`

In g100 the subtle border is #525252, Carbon's border-subtle-01 at gray-70, and the hover is #333333, its layer-hover-01. The selected border token, which nothing drew, is gone from both themes. The shell's rule stays #393939, Carbon's border-subtle-00.

> *Carbon moved g100's border-subtle-01 from gray-80 to gray-70, and White's from gray-20 to gray-30, between version 11.0 and 11.30 of its themes. White's token had been copied after the move and g100's before it, so the two themes stood on different versions of Carbon. A comparison of every token named after a Carbon token against Carbon's current themes found these two values out of date, and the unused selected border with them. The tokens Carbon now writes as translucent, the background hover and the placeholder, keep the solid values that match on their grounds.*

---

### D-173 The landing and the empty states as Carbon's empty state

`2026-11-03` `graphical`

The landing's title is set in heading-03 over its text in body-01, and New project stands as the one primary button, Open project and Load example beside it as ghosts. An empty state in a pane sets its title in body-compact-02 over its text in label-01.

> *The landing's title stood at the 14-pixel semibold of a field label and read like a note on the first screen a new user sees. Carbon for IBM Products' EmptyState sets its title in heading-03 over body-01 at its default size, and in body-compact-02 over label-01 at its small size, and Carbon's empty state pattern directs the user to a primary action button under the text. New project is the primary since the landing is seen when no project is open, mostly once, every later visit restoring the stored project, so its one strong action is the step into real work, with the example beside it. The order follows F-APP-002's, new, saved, example.*

---

### D-174 Every table as Carbon's data table

`2026-11-03` `graphical`

The relationship pane's lists and a view's sheets follow Carbon's data table. The rows stand on the layer with their text in the secondary colour, the relationship list's row coming to the primary text when pointed at. Cells are padded 16 pixels at the sides, and the head band meets the rows with no rule, a group head keeping the rule over the columns it spans. A view's column keeps its kind's width, the text inside it narrower by the padding.

> *The two tables differed, the relationship list on the pane's background in the primary text, the view's sheet padded 12 pixels with a rule under its head band. Carbon's data table puts its body on $layer in $text-secondary, the hovered row in $text-primary, pads its cells $spacing-05, and draws no rule between the head band and the rows. The view's sheet is kept to it even while which views stay in the beta is open, since the model workbook stays.*

---

### D-175 The panes' sizes in every mode

`2026-11-03` `product`

Each pane has a floor, a fold point where one folds, a default, and a ceiling, as the table has them. A fold point is half the floor, held as its own number. Picking holds the editor at its head alone, the entity named and Edit entity stood down, and the relationship pane takes the rest of the column with the sash gone, its head at the filter row's 32 so both rules run level with the navigator's rows, the filter and Messages stood down, the editor whole again at its height when Done or Cancel ends it. The library tree opens at its default every time. The relationship pane has no ceiling. The chevrons say Hide and Show.

| Pane | Floor | Fold point | Default | Ceiling |
|---|---|---|---|---|
| Navigator | 341 | 170 | 341 | the row less the column's floor |
| Column | 325 | none | the rest | none |
| Editor | 65, or 33 while picking | none | the rest | none |
| Relationship pane | 185 | 92 | 337 | none |
| Library tree | 200 | none | 341, every opening | the row less the preview's floor |
| Preview | 209 | none | the rest | none |

> *The relationship pane's ceiling of 977 existed to cap the hold while picking, and the hold held the pane at a height taken from the room at the start, which a shrinking window could not take back. Picking is done in the tree and the graph, and the editor's tabs and form serve nothing under it, so the pane takes their room, while the head stays so the user keeps sight of what the picking is for. A fold point was half the floor by derivation, and is now a number of its own, so a floor can move without moving where a pane folds. Picking is a mode of its own, so the row names what it is for with the editor's action stood down, as every action stands down under a mode. The filter filters the relationships the picking greys, so it stands down. The library is entered seldom and opens the same way each time, where the panes that stay keep the width they were dragged to. Collapse and expand said what the pane did, hide and show say what the user gets. Amends D-146 and D-166.*

---

### D-176 Carbon's motion on dialogs and folds

`2026-11-03` `graphical`

A dialog enters as Carbon's modal does, the overlay fading in and the dialog rising 24 pixels into place over 240 milliseconds on the expressive entrance curve, and the library fades in over the editor the same way. A pane folded or opened by its chevron, a key or a double click on its sash moves to its size over Carbon's moderate motion, 150 milliseconds on the productive curve, a picking taking the column and giving it back over 240, and a drag moves it at once. A pane standing down under a mode fades to the disabled strength over 150, the toolbar's buttons greying in step. A reader who asks for less motion gets none. On Edit the first field takes the focus with the form held at its left edge.

> *A dialog appeared and a pane folded in one frame, where Carbon's modal and side panel enter with motion, and the tooltip already faded in. The motion is only where Carbon has it, tiered as Carbon tiers it, 150 for a small expansion and 240 for a large one or an entrance, so menus, tabs and tree rows stay as they are. The stand-down faded at 70 milliseconds, too quick to see. A drag is excluded since the engine's sizes must follow the pointer exactly. The first editable field of an entity stands in the right-hand column, and focusing it scrolled the form 149 pixels sideways so Identifier was cut off at the left, which the focus without scrolling ends.*

---

### D-176 The relationships sheet at widths its names and ends fit

`2026-11-03` `graphical`

An identifier column is 10 ems wide, the room a name of the form Source identifier needs beside the sort arrow, a revision's mark 9 and a choice 13, the room their one-word names take between the data table's 16-pixel padding and the arrow. On the relationships sheet each end's designation stands at the reference's 15 ems and its title at prose's 34. A sheet's default widths are set so that in ordinary use neither a column's name nor a cell wraps, and a value longer than that wraps inside its column. Amends D-159 and D-165.

> *At 9 ems every identifier column named after its side or its type wrapped its name onto two lines, Source over identifier, which read as broken rather than as a head. One em more holds every such name but the two of the safety function specification. An end of a relationship is often a requirement of the legislative framework, whose designation reads Annex III, section 1.4.2.2 and wrapped at the designation's 10 ems on most rows, so the sheet is unreadable at the width that serves a designation typed by the user. At the title's 22 ems thirteen rows of the example wrapped a title, where of its 88 distinct titles only one is longer than prose's width, so on the example one title wraps, the 113 characters of the essential requirements' heading.*

---

### D-177 The risk assessment's own widths and the requirements beside the measures

`2026-11-03` `product`

A view sets a column's width in ems where the column holds less than its kind allows for, and the kinds keep their widths where a view sets none. In the risk assessment a related list and a sentence that runs on, the hazardous event, a rationale, the evaluation and the notes, are 24 ems, and the potential consequence 15. The scenario's own columns are Identifier, Designation and Title. Under Risk reduction two columns follow the safety functions, System requirements, every requirement expressing a listed measure or function as one list, each once, and System verifications, every verification verifying one of those requirements. Amends D-159, D-164 and D-165.

> *At the kinds' widths the sheet ran to 8349 pixels, eight columns of prose at 34 ems making most of it, where the lists held at most 248 pixels on a line and the consequence 137. One width per kind serves the workbook, whose columns hold whatever the field holds, and a view that knows what each column holds sets less. Measured over the example, 24 ems holds every list line with its glyph and identifier, and a sentence wraps at any width, so the same 24 trades lines for columns in view. The prefix on the scenario's columns parted them from the lists' identifier columns, which are gone. A reader of a scenario's risk reduction asks what was required of the measures and how it was verified, which the requirements and verifications answer in one place, as a net list, since a row is about the scenario and not about one measure.*

---

### D-178 A listed entity by its identifier, the label on hover

`2026-11-03` `product`

In every view a listed entity stands as its glyph and identifier, the identifier an operational tag that opens the entity in the editor, with the tooltip every tag has, the type's name as its caption and the entity's label as its main line, Protective measure over [PM-2] Interlocked Guard. In the risk assessment a column's name never wraps and widens its column where it must, and each column's ems are the room its content takes on the example, a list 11, the title 16, the consequence 15, a sentence 24, the notes 30, so the table is as compact as its names and content allow. In the file a fitted column is never narrower than its name. The tabs per phase are back beside the tab of all scenarios, each counting its rows in its name, since the fitted table reads at a glance and a phase's scenarios are what a reader of one lifecycle stage asks for. A rating's tags in a view carry the same tooltip as the editor's rating cell, the parameter's name over its value with the rationale beneath, and the rating's name over what it comes to. In the file each listed entity keeps its identifier and label on its line. Amends D-131, D-164 and D-177.

> *The labels beside the identifiers made the risk assessment wide and busy, eight lists of them on a row, where the identifier and the glyph say which entity and of what type, and the label is a hover away. The tooltip is the one tooltip of D-084, Carbon's, as a rating parameter in the editor and a message tag show theirs, caption and main line, where the identifier had carried the type's name in the browser's own title against that decision. The workbook's own cells already stood as identifiers, so the views now read alike. A workbook has no hover and is read away from the model, so the file keeps the label. The rating tags of the risk assessment had carried the browser's title too, since the report was written before the tooltip was made one, and a column head's own title attribute went with them, nothing having used it.*

---

### D-179 The safety function specification traceable both ways, and the views named for their documents

`2026-11-03` `product`

The views are the risk assessment report, the safety function specification and the project model workbook, each named for the document it exports. The safety function specification opens with the project and its revisions and holds four tables. Safety concept has one row per safety function, its identifier, designation, title and description under Safety function, its other attributes under their tabs' names, under Architecture the functions it is part of, the functions it decomposes into and the elements it is allocated to, as identifiers, and under Annotations its diagram's file and its notes, the drawings saved beside the specification in one zip as the workbook saves them. One type opens the rows of each tab, so its identifier, designation and title are named plainly. Requirements has one row per system requirement expressing any function, each once, its attributes under System requirement and under Relationships the safety functions it expresses and the system verifications verifying it. Verification has one row per system verification verifying any of those requirements, each once, its attributes under System verification and under Relationships the requirements it verifies and the functions those express. Results has one row per run under the verification's identifier. Every table is fitted to its names at the risk assessment's widths. The Risk assessment and Architecture tabs are gone. Amends D-112, D-164 and D-178.

> *A function's requirements and verifications are shared, one requirement expressing several functions and one verification verifying several requirements, and a row per function and requirement repeated each shared one, so a reader could not tell from the sheet what a requirement served without collecting its rows. One row per requirement and per verification with the entities it stands between, as identifiers, reads both ways in one place. The risk assessment tab repeated what the risk assessment report holds, and the architecture is three lists a function carries, which stand beside its other attributes. The report's name went to Risk assessment on 1 November and comes back, since a view is named for the document it exports and the regulation's document is the risk assessment, which the report presents, and the workbook takes the project's name since it is the project, not a model of something else.*

---

### D-180 The views leave as Excel alone, and the reviews folder goes

`2026-11-03` `product` `repository`

A view is saved as an Excel workbook and in no other format. The Markdown document, its module, its tests and the chapter, caption, prose and figure blocks only it drew are gone, and a save always takes the whole view. The repository has no `reviews` folder. A review asked for is working material in `temp`, meant to go once what it found is recorded in the decision log. Amends D-103 and D-104.

> *No view has offered Markdown since the safety function specification became tables, so the document writer, its escaping and the blocks it drew were code nothing ran, with a security control and an exit point guarding an export that could not happen. The reviews folder held eight reviews whose findings the decision log records, and nothing cited them that the log does not say. A review's worth is what it changes, which the log keeps.*

---

## 3. Undecided

The questions below are raised but not yet decided. Each stays here until it is settled and entered as a decision.

### U-013 Diagrams off per project

`2026-09-27` `product`

Whether a project may turn its diagrams off in its settings, so that no entity has a Diagram tab, nothing offers the editor and no consent is asked, for a project that never wants the external service loaded.

> *Affects the three types carrying a diagram and the project's settings. Built once as a choice the Diagram tab waits on and taken out the same day. A choice on the project sweeps what every entity holds under its old value when it changes (attributes §1.4), so turning diagrams off would have deleted every drawing. If it comes back, the tab must wait on the setting without the sweep touching the drawing, which the file must keep (F-PER-010).*

---

### U-012 Rating in the views

`2026-09-23` `product`

Whether the views rate in place, or ratings are made only in the editor as today.

> *Affects the risk assessment view. Left to dogfooding, since nothing in the views depends on it.*

## 4. Superseded

Entries replaced by a later decision, kept as a record of what was chosen and when.

---

### D-081 The beta behind one shared login

`2026-09-25` `architecture` `repository` `superseded by D-113`

During the beta the software at app.openconformity.org is reachable only with one login shared with the invited testers. The gate is a Cloudflare Worker doing HTTP Basic Authentication on the route in front of the Pages deployment, configured on the host with the login as its variables, and the address the host gives every Pages project is covered by a Cloudflare Access policy. The software knows nothing of the gate. The Worker's source and its settings are kept in the sandbox as a record.

> *The beta is for invited testers, and a login that travels with the invitation is what steers it to them. Basic Authentication over HTTPS is enough for that and no more, and the browser keeps the credentials for the session so the software's own requests pass unprompted. A gate written into the deployment, as a Pages Function, would put server-side code where C-TEC-007 forbids it, so the gate stands in front of the deployment instead, where removing one route ends it. Access with a one-time code per tester was weighed and would have given revocation per tester, but not one shared login. The exception in D-071 is not touched, since the gate receives what the browser sends to the host anyway and hands nothing on.*

---

### D-044 Freeform navigator

`2026-08-11` `product` `superseded by D-087`

The navigator is independent of the metamodel. Entities and folders are placed anywhere in the tree, and placement carries no meaning: it neither creates nor requires a relationship. The metamodel continues to govern which entities exist and how they may relate.

> *The tree is filing rather than structure. A user can work with folders alone, build full traceability, or organise a machine so that a subsystem folder holds its own elements, hazards, measures and requirements. Composition governs deletion rather than placement, so a hazard can exist before its element and imported content needs no owner. Exports that depend on relationships are unavailable to a user who does not create them, which is a consequence rather than a fault. Settles U-009.*

---

### D-080 The beta at the root

`2026-09-25` `repository` `superseded by D-082`

The beta generation is promoted to the root. The software is `app`, its tests are `tests` beside it, and the attributes draft is the published attributes document. The sandbox keeps the generations the project has passed, the working notes and proposals, the beta gate, and the site iterations.

    app/            the published software
    tests/          headless tests for the software
    site/           the published project site
    docs/           the project documentation
    schema/         the data model schema files
    sources/        the sources in editable formats
    sandbox/        the non-published work-in-progress
      app/          generations of the software
        poc/        frozen original proof of concept
        demo/       frozen demonstration prototype
      notes/        working notes and proposals
      gate/         the beta gate, a Cloudflare Worker
      site/         iterations of the project site

> *The sandbox did what D-078 built it for, and development now happens where the software is published, on the develop branch, with main as its release snapshot (D-018). The tests sit beside the software rather than inside it, since everything under app is served and the tests are not for serving, and not in the sandbox, since they belong to the software on the same branch. The frozen demo was brought level with the published copy before the root was replaced, so the record is what was live. Supersedes D-078.*

---

### D-078 Sandbox by generation

`2026-09-24` `repository` `superseded by D-080`

The repository is organised by kind, and the sandbox groups each deployable's generations under it. The generation in development mirrors the published layout, with the software, its tests and its notes side by side, and a generation that is passed is frozen in place.

    app/            the published software
    site/           the published project site
    docs/           the project documentation
    schema/         the data model schema files
    sources/        the sources in editable formats
    sandbox/        the non-published work-in-progress
      app/          generations of the software
        poc/        frozen original proof of concept
        demo/       frozen demonstration prototype
        beta/       the generation in development
          app/      the software, as app/ will be when it is published
          tests/    headless tests for the software
          notes/    working notes and the draft documents of the generation
      site/         iterations of the project site

> *The software and the site are two deployables, so their generations belong under each rather than beside each other. Grouping by generation shows at a glance which is frozen and which is live, and a generation folder that mirrors the root means promotion is a copy over the published directory with nothing renamed. The notes and draft documents of a generation live with it, since they are the record of how that generation was made, and a draft is moved by hand to the documentation when it lands. Supersedes D-049.*

---

### D-011 Privacy by design

`2026-07-15` `architecture` `superseded by D-071`

No server contact, no tracking, no analytics, no data collection. All processing happens in the user's browser. No third-party assets are loaded at runtime, including fonts.

> *A tool for a manufacturer's confidential product data must not transmit it. Running entirely in the browser makes leakage impossible by construction rather than by promise.*

---

### D-049 Repository layout

`2026-08-11` `repository` `superseded by D-078`

The repository is organised by kind. Each deployable directory is self-contained, the editable design sources sit apart from the artefacts they export, and work in progress is kept in a sandbox outside the deployables.

    app/            the published software
    site/           the published project site
    docs/           the project documentation
    schema/         the data model schema files
    sources/        the sources in editable formats
    sandbox/        the non-published work-in-progress
      app/          iterations of the software
      site/         iterations of the project site
      demo/         frozen demonstration prototype
      poc/          frozen original proof of concept

> *Separate deployments (D-034) mean each served directory must hold everything it serves. The sandbox mirrors the deployables for work in progress and keeps the frozen versions the project has passed through, so each remains readable beside the work that replaced it. Keeping the sandbox outside the deployable directories is what stops unfinished work being published. Supersedes D-037.*

---

### D-023 "Shall" is spec.md only

`2026-07-16` `documentation` `superseded by D-047`

Requirements language is reserved for the specification. design.md is written in present-tense declarative, describing the tool as designed.

> *The exclusivity is what gives "shall" its force. If design.md contained requirements, no reader could tell which sentences bind and which describe.*

---

### D-024 Iterative build

`2026-07-17` `documentation` `superseded by D-047`

design.md is the stable why and what. spec.md grows in build order, not in one pass. The exception is the data model, which is specified before code.

> *Everything depends on the data model, and changing it later means rewriting the tool, so it is specified first. Beyond that, specifying only the slice being built keeps the specification honest: it describes what exists or is about to, not a guess at the whole tool.*

---

### D-032 Referenced data model

`2026-07-21` `architecture` `documentation` `superseded by D-048`

The data model is defined by a schema, versioned as its own artifact and referenced by spec.md. The schema is the authoritative definition. design.md explains the model as readable context but binds nothing; where design.md and the schema disagree, the schema is truth and design.md is corrected to match. spec.md states a stable conformance requirement and does not restate the model's structure.

> *The metamodel is expected to iterate heavily through building and testing, so the model cannot live in spec.md without churning the specification. Separating the stable commitment from the volatile definition lets each change at its own rate: spec.md commits that projects conform to the data model and stays put, while the schema and design.md iterate until the model freezes at a first version. The schema is machine-readable and enforceable; design.md is the red thread a reader follows to understand the whole. Follows D-024, which specifies the data model before code, and keeps to D-022 by giving each document one job: spec.md requires, the schema defines, design.md explains.*

---

### D-037 Repository layout

`2026-07-23` `repository` `superseded by D-049`

The repository is organised by kind. Each deployable directory is self-contained, the editable design sources sit apart from the artefacts they export, and throwaway work is kept in a sandbox outside the deployables.

    app/            the software
    site/           the project site
    docs/           the specification, decisions, and design
    schema/         the data model, as one schema file per document type
    sources/        editable design sources
    sandbox/        throwaway work
      app/          iterations of the software
      site/         iterations of the project site
      poc/          the original proof of concept, frozen

> *Separate deployments (D-034) mean each served directory must hold everything it serves, so app/ and site/ each carry their own assets. What remains in sources/ is the material nothing serves, the editable originals from which the exports are produced. The sandbox mirrors the deployables for work in progress, so sandbox/app holds iterations of the software and sandbox/site holds explorations of the site. It also keeps the proof of concept the project started from, which is frozen as a record rather than iterated on, and so sits beside the two working areas rather than in one of them. Keeping the sandbox outside the deployable directories is what stops throwaway work being published: anything inside site/ is served the moment it is pushed. Supersedes D-035.*

---

### D-042 Fewer documents

`2026-08-06` `documentation` `superseded by D-050`

The document set is `about.md`, `requirements.md`, `metamodel.md`, and `decisions.md`, with `template.md` giving the form the prose documents follow. `user-interface.md` is removed and what it described is stated as requirements. `use-cases.md` is not written. `metamodel.md` becomes a Mermaid diagram in place of a prose document and its exported image, and does not follow the template.

> *Writing everything as prose before building forced repeated iteration of documents that the code states more accurately. What survives is what nothing else can carry: requirements are verifiable, the metamodel is the model, and the log holds the reasoning. Interface behaviour became requirements rather than description, since a requirement is checkable where prose is not. A Mermaid diagram is text in the document, so it cannot drift from a source it is exported from. Supersedes D-038 and D-040.*

---

### D-007 Risk Reduction Measure term

`2026-07-15` `product` `superseded by D-046`

The canonical term is Risk Reduction Measure (RRM), not Protective Measure.

> *Chosen with knowledge of ISO 12100, which uses "protective measure" formally. "Risk reduction measure" is more widely used in industry and more self-explanatory to readers without ISO fluency.*

---

### D-003 No standard content reproduced

`2026-07-14` `legal` `superseded by D-029`

The tool does not include or reproduce copyrighted content from harmonized standards: no clause text, no clause titles, no Annex ZA mappings.

> *Standards are sold by national standardization bodies. The knowledge the tool is built on is limited to what is public: legislation, guidance, and the published lists of harmonized standards.*

---

### D-020 Repository layout

`2026-07-19` `repository` `superseded by D-033`

Assets are grouped by kind, with the editable source beside its exports. One Figma file per mark set and one draw.io file per diagram set, each exporting the artefacts the site consumes.

```
assets/
  fonts/        vendored typefaces, with licence and origin
  marks/        marks.fig, and the wordmark, favicon, and square it exports
  diagrams/     diagrams.drawio, and the SVG it exports
```

> *One copy of each artifact, referenced from everywhere, duplicated nowhere. In a repository with no build step, nothing keeps copies in sync except the maintainer's memory. The extension distinguishes source from export, so the two live together rather than split across folders. Supersedes an earlier masters-in-`docs`, exports-in-`assets` split, which fragmented each asset across two locations.*

---

### D-022 Document set

`2026-07-19` `documentation` `superseded by D-038`

Three documents, each with one job. `design.md` describes what the product is and why. `spec.md` states what it shall be and do. `decisions.md` records what was chosen and why. `README.md` owns the links between them.

> *Values are specified in spec.md, the design document carries the concept, and this log carries the reasoning. No document restates another. The README owns the links and points down; nothing links up or sideways, so a rename breaks one thing rather than four.*

---

### D-027 Type by shape

`2026-07-19` `graphical` `superseded by D-043`

Entity type is distinguished by icon, not by colour. The interface is monochrome plus a single accent, specified in spec.md.

> *Roughly one in twelve men has a red-green colour vision deficiency, in a male-dominated field, and no palette of several hues separates cleanly under every deficiency. An icon's shape is legible under all of them. A derived multi-colour palette, one hue per pillar, was built and verified against dichromacy simulation, then removed: it solved a problem that shape does not have. Colour carries no meaning; it is at most a speed aid, never the carrier.*

---

### D-028 Wordmark and favicon identity

`2026-07-19` `graphical` `superseded by D-041`

The brand is the wordmark "openconformity" and a favicon, and nothing else: no logo, no symbol, no monogram. The favicon is a square in the accent colour. The full graphical profile — typefaces, accent, and marks — is specified in spec.md.

> *A wordmark renders identically anywhere with no asset to maintain, and a single accent square is legible at 16 pixels where a wordmark is not. A monogram becomes a second mark to recognise; a plain square does not. Composition onto any surface is done per surface, so no banner or social-preview assets are kept in the repository.*

---

### D-029 Standard content from OJEU

`2026-07-19` `legal` `superseded by D-036`

The tool does not include or reproduce content from harmonized standards beyond what is published in the harmonized-standards lists in the Official Journal of the European Union. Those lists publish standard references and titles, which may be used. Clause text, tables, figures, and Annex ZA mappings are not published there and are not reproduced.

> *Standards are sold by national standardization bodies, so the tool is built only on public information: legislation, guidance, and the OJEU lists. The boundary is what the OJEU publishes. References and titles appear there and carry no separate licence, so they are usable; the body of a standard does not and is not. Specified in spec.md C-PRJ-005.*

---

### D-033 Repository layout

`2026-07-21` `repository` `superseded by D-035`

The repository is organised by kind, with the site at the root and a directory for each kind of content. Assets are grouped by type, with the editable source beside the artefacts it exports.

    app/            the demo mockup
    poc/            throwaway proofs of concept
    docs/           the specification, decisions, and design
    assets/
      fonts/        vendored typefaces, with licence and origin
      marks/        marks.fig, and the wordmark, favicon, and square it exports
      diagrams/     diagrams.drawio, and the SVG it exports
    schema/         the data model, as one schema file per document type

> *One copy of each artefact, referenced from everywhere and duplicated nowhere. In a repository with no build step, nothing keeps copies in sync except the maintainer's memory. Keeping an editable source beside its exports means the two are found and updated together rather than split across folders. Supersedes D-020, which covered assets only, and adds the schema directory holding the data model (D-032).*

---

### D-035 Repository layout

`2026-07-23` `repository` `superseded by D-037`

The repository is organised by kind. Each deployable directory is self-contained, and the editable design sources sit apart from the artefacts they export.

    app/            the software
    site/           the project site
    docs/           the specification, decisions, and design
    schema/         the data model, as one schema file per document type
    sources/        editable design sources
    poc/            throwaway proofs of concept

> *Separate deployments (D-034) mean each served directory must hold everything it serves, so app/ and site/ each carry their own assets. This reverses the principle in D-020 and D-033, where one copy of each artefact was referenced from everywhere: a deployment root cannot reach above itself, so the typefaces and marks are duplicated rather than shared. What remains in sources/ is the material nothing serves, the editable originals from which the exports are produced. Supersedes D-033.*

---

### D-038 Document per concern

`2026-08-01` `documentation` `repository` `superseded by D-042`

One document per concern, created when the need arises. `design.md` is dissolved, `about.md` carries the background, concept, principles, and scope, `metamodel.md` the entity types and relationships, and `user-interface.md` the interface concept. `spec.md` is renamed `requirements.md`. Every document opens with its title and an overview in prose, followed by numbered chapters, with references last. There is no table of contents, the outline in GitHub and the editor serves that purpose. The form is kept as `template.md`. Files are named for their content, closed compounds written as the literature writes them (`metamodel.md`), multiword names hyphenated (`use-cases.md`), uppercase reserved for root meta-files. The design sources follow the same rule (`metamodel.drawio`, `visual-identity.fig`), and `sources/` holds editable originals that require a tool to edit and whose exports are consumed elsewhere. `README.md` owns the index. A document may point to another but never depends on or restates it.

> *A single design document mixed content that changes weekly with content that changes yearly, so no diff was clean and the document never felt finished. Small documents of one concern iterate independently, give the metamodel its own history, and let a reader pull only what a task needs. Content-named files are understood without being opened, which the genre names spec and design were not. Supersedes D-022.*

---

### D-040 Use cases as a document

`2026-08-01` `documentation` `superseded by D-042`

Use cases complement the requirements in a document of their own, `use-cases.md`. A requirement states a capability, verifiable in isolation. A use case states a sequence, how a user reaches a goal. Neither names interface elements, which belong to the design.

> *Requirements written at the level of user interaction would multiply into hundreds and constrain the implementation. The sequences live in use cases instead, keeping the requirements few and capability-shaped. Every system response in a use case should trace to a requirement, so writing the flows also surfaces the requirements that are missing.*

### D-112 The safety functions as a register in Excel

`2026-09-27` `product` `superseded by D-130`

The safety function specification is also saved as an Excel workbook, as a register: one row per function in tree order, the function and its description first, then its relationships, then a column for each field under the name of its tab, the required integrity level as one column whatever the standard, and the notes last. Saved whole it is one sheet of every function, and from a function's tab its row alone. The diagrams stay in the Markdown.

> *In a spreadsheet safety functions are compared side by side, which a register shows and blocks of small tables do not. The register reads the same tabs the specification does, so a field added there appears in both. A picture in a workbook needs a raster copy the software cannot make without drawing it, so the diagram travels with the Markdown alone.*

---

## 5. References

| No. | Reference | Link |
|---|---|---|
| [1] | draw.io, Embed mode | https://www.drawio.com/doc/faq/embed-mode |
| [2] | draw.io, Configure the diagram editor | https://www.drawio.com/doc/faq/configure-diagram-editor |
