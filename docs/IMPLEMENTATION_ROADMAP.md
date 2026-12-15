# Implementation Roadmap

- [x] Phase 0: inspect repository; establish product, architecture, data, API, editor, and risk documentation.
- [ ] Phase 1: foundation, local Compose/PostgreSQL, Spring Boot, React/Vite, migrations, identity foundation, responsive themed shell.
- [ ] Phase 2: owner-scoped hierarchy CRUD, recursive tree, move/reorder/duplicate/archive.
- [ ] Phase 3: Lexical foundation, core text blocks, read/edit, revision-aware autosave, outline.
- [ ] Phase 4: code, math, tables, lists/checklists, and editor extensions.
- [ ] Phase 5: media storage, upload flows, nested resizable layouts.
- [ ] Phase 6: stable internal links, anchors, backlinks, related and broken links.
- [ ] Phase 7: questions, favorites, review history, sessions, and flashcards.
- [ ] Phase 8: PostgreSQL full-text search and document exports.
- [ ] Phase 9: accessibility, security/performance review, operations, and user documentation.

At each phase update this checklist, decisions, limitations, and verification results. Keep the app runnable at phase boundaries.

## Phase 1 progress (2026-12-15)

- [x] Vite/React/TypeScript shell with responsive three-panel layout, light/dark themes, and persisted side-panel/theme settings.
- [x] Spring Boot API scaffold, Spring Security baseline, Actuator health, PostgreSQL connection configuration, and Flyway V1 schema.
- [x] Local Docker Compose definition for PostgreSQL and API container.
- [x] Brand assets referenced in the shell direction; typography/color tokens established.
- [ ] Replace static sample document/tree/inspector content with real Phase 2 and 3 API-backed features.
- [ ] Set up an initial personal authentication flow.
- [ ] Run PostgreSQL migration and API startup with container images available.
- [ ] Add frontend routing/query/state/forms and real editor in later phases.
