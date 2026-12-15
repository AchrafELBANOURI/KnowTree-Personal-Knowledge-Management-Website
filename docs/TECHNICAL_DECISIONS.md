# Technical Decisions and Open Questions

## Decisions

- Use a modular monolith and owner-scoped data from the first migration.
- Model spaces/folders/notes in one UUID adjacency-list table; enforce cross-row hierarchy invariants in transactional services.
- Persist versioned Lexical JSONB and relational document metadata separately.
- Use optimistic concurrency for autosaves; stale saves must never overwrite a newer revision.
- Treat favorites as question state and review history as append-only events.
- Store media through a storage interface; document nodes store asset IDs only.
- Keep stable section IDs on headings and stable node IDs in internal links.
- Use Flyway for DDL and verify dependency licenses before installing packages.

## Risks to resolve with prototypes

1. Lexical versioning and custom node migrations across upgrades.
2. Selection, keyboard navigation, and drag/drop in nested resizable layouts.
3. Concurrent reorder semantics for sibling nodes.
4. Authentication suitable for a single-user local deployment and future accounts.
5. Media orphan cleanup and coordination between filesystem and database.
6. Export fidelity for nested layouts, math, tables, and media.

## Dependency verification gate

Before adding a dependency, record package, version, upstream license, transitive concerns, and purpose. Prefer requested ecosystem packages and avoid paid add-ons. Verify the exact chosen `react-resizable-panels` release license before adoption. No packages were added during Phase 0.

## Phase 1 implementation notes

- Frontend package versions are recorded in `frontend/package-lock.json`; React/Vite and Lucide are MIT licensed, TypeScript is Apache-2.0, and React type declarations are MIT.
- Flyway V1 establishes initial owner, hierarchy, documents, media, tags, links, questions, revision, preference, and color tables. Cross-row hierarchy and ownership constraints still require service-layer enforcement.
- Local Compose credentials are development-only. Replace with environment-managed secrets before any shared or production deployment.
