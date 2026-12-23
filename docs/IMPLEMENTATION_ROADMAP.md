# Implementation Roadmap

- [x] Phase 0: inspect repository; establish product, architecture, data, API, editor, and risk documentation.
- [x] Phase 1: foundation, local Compose/PostgreSQL, Spring Boot, React/Vite, migrations, identity foundation, responsive themed shell.
- [x] Phase 2: owner-scoped hierarchy CRUD, recursive tree, move/reorder/duplicate/archive.
- [ ] Phase 3: Lexical foundation, core text blocks, read/edit, revision-aware autosave, outline.
- [ ] Phase 4: code, math, tables, lists/checklists, and editor extensions.
- [ ] Phase 5: media storage, upload flows, nested resizable layouts.
- [ ] Phase 6: stable internal links, anchors, backlinks, related and broken links.
- [ ] Phase 7: questions, favorites, review history, sessions, and flashcards.
- [ ] Phase 8: PostgreSQL full-text search and document exports.
- [ ] Phase 9: accessibility, security/performance review, operations, and user documentation.

At each phase update this checklist, decisions, limitations, and verification results. Keep the app runnable at phase boundaries.

## Phase 1 completion (2026-12-16)
- [x] React/TypeScript/Vite shell with desktop/mobile layouts, persisted light/dark theme, and collapsible sidebars.
- [x] Redux Toolkit shared preferences/auth state, RTK Query API health and sign-in client, and React Router foundation.
- [x] Tailwind CSS setup, React Hook Form/Zod local sign-in form, and Framer Motion mobile drawer transitions.
- [x] Spring Boot modular package boundaries, record-based health/current-user DTOs, environment-configured BCrypt-backed personal HTTP Basic identity, and Actuator health.
- [x] PostgreSQL schema/migrations and database/API integration verified by the project owner.
- [x] Docker Compose services for PostgreSQL, API, and Nginx frontend; Vite proxy retained for development.
- [x] PostgreSQL backup script with custom-format dumps and a documented restore drill.
- [x] Frontend production build, Compose configuration, and Java 25 compilation verified during implementation.

The workspace note content remains a visual scaffold pending later knowledge/document phases. The local HTTP Basic identity is an initial single-user foundation; persistent account flows and end-to-end owner scoping will be completed with their domain features. Scheduled off-machine backups and restore drills are operational follow-up before production use.

## Phase 2 completion (2026-12-18)
- [x] Owner-scoped knowledge node endpoints and validated DTOs for spaces, folders, and notes.
- [x] Recursive tree response; create, list, rename, move, reorder, duplicate, archive, and delete operations.
- [x] Parent/child kind and cycle checks, recursive archive, owner lookup isolation, and composite same-owner parent foreign key.
- [x] Redux Toolkit Query tree cache and interactive sidebar controls for hierarchy management.
- [x] Frontend production build and Java compilation verified; integration behavior against PostgreSQL remains to be exercised locally.

The Phase 1 identity is a single environment-configured user. The first knowledge API request creates its matching database owner row; multi-user account provisioning remains future work. UI move/reorder controls are deliberately simple prompts and should be replaced by polished dialogs in a later UI pass. Collection endpoints currently return the owner's full active hierarchy without pagination; add paging/virtualization when usage warrants it.
