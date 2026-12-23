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

- Frontend package versions are pinned in `frontend/package.json` and `frontend/package-lock.json`; verify upstream and transitive licenses when adding packages. Current React, Redux Toolkit, RTK Query, Tailwind, Framer Motion, Vite, React Hook Form, Zod, and Lucide dependencies use permissive open-source licenses.
- Flyway V1 establishes initial owner, hierarchy, documents, media, tags, links, questions, revision, preference, and color tables. Cross-row hierarchy and ownership constraints still require service-layer enforcement.
- Local Compose credentials are development-only. Replace with environment-managed secrets before any shared or production deployment.


## Phase 1 architecture choices
- Redux Toolkit owns shared frontend preferences; RTK Query owns request lifecycle and server cache. Do not add Zustand or TanStack Query to this app.
- React Router is the navigation foundation. Framer Motion is reserved for brief drawer transitions; CSS remains preferred for simple hover/focus effects.
- Backend packages begin with `identity` and `platform.health` boundaries. Use Java records for immutable request/response DTOs. Add sealed types only when a closed set of domain alternatives exists.
- Spring Security uses an environment-configured personal development identity with BCrypt and stateless HTTP Basic for the initial API. The frontend sign-in form validates credentials through `/api/auth/me`; credentials are held only in Redux memory. This is a foundation, not multi-user account management; durable user accounts and per-resource ownership wiring remain part of knowledge/identity features.
- Nginx serves the production SPA and proxies API routes; Vite retains its development proxy.
- Add indexes to support known lookup paths. Defer partitioning until data volume and query plans show a clear benefit.
- Keep manual PostgreSQL custom-format backups and document restore/retention. Production needs off-machine copies and restore drills.

## Deferred tools and adoption triggers
- Spring AOP: add for cross-cutting telemetry or auditing only when explicit aspects simplify repeated behavior; keep authorization and business rules in normal code.
- Spring Data Specifications / CriteriaBuilder: add when search filters become combinatorial; use explicit repositories or SQL for simpler queries.
- Kafka: defer until durable asynchronous workflows or independently deployed consumers require a broker.
- Redis: defer until measured cache, distributed rate-limit, or coordination needs justify an additional stateful service.
- Database partitioning: defer until table growth and query plans justify the operational and migration cost.
- React Hook Form and Zod validate the local sign-in form; reuse them for feature forms while keeping server validation authoritative.

## Phase 2 decisions
- The configured local HTTP Basic username resolves to a database owner row on first hierarchy API use. The row uses the configured password hash; durable multi-user identity provisioning remains deferred.
- Hierarchy mutations are transactional and owner-filtered. Database foreign keys enforce owner consistency for parent links; service checks enforce node-kind and cycle rules.
- Archive is recursive and soft; delete is physical and cascades through descendants and dependent records. Duplication currently copies the node subtree only; document copying will be implemented with the document phase.
