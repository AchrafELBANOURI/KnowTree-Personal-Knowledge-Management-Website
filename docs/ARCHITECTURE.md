# Knowtree Architecture

## Architecture style
A modular monolith: React/TypeScript SPA, Spring Boot REST API, and PostgreSQL. Keep domain boundaries explicit without microservices. Suggested backend modules: identity, workspace/preferences, knowledge, document, media, linking, question, revision, and search.

## Runtime boundaries
- Frontend uses React Router for navigation, Redux Toolkit for shared client state and preferences, and RTK Query for API requests/cache/invalidation. Feature-local transient UI state stays in component state. React Hook Form and Zod validate the local sign-in flow and should be reused for domain forms; server validation remains authoritative.
- Backend owns authorization, hierarchy invariants, document persistence, autosave ordering, media lifecycle, review logic, and search.
- PostgreSQL is authoritative. Browser storage may retain UI preferences or transient recovery data but is not the persistence system.
- Local filesystem media sits behind a storage interface; the database stores opaque asset IDs and metadata, never arbitrary paths.

## Domain model
`knowledge_nodes` is a unified adjacency-list tree keyed by UUID with `kind` (SPACE/FOLDER/NOTE), `parent_id`, owner, title, order key, archive state, and timestamps. Root spaces have no parent; all other nodes require one. A note is always a leaf. Database constraints enforce local invariants; transactional service validation enforces parent kind, same-owner moves, no cycles, and descendant preservation. Use indexed recursive queries for subtree operations. Ordering is separate from identity.

`documents` is one-to-one with NOTE and stores JSONB Lexical state, schema version, revision/version, and updated timestamp. Frequently queried metadata remains relational. Content retrieval is provided through an owner-authorized service for future RAG integration.

Questions belong to notes. Review sessions have ordered question membership; append-only review-history entries capture each attempt, self-assessment, and timing. Favorite status belongs to the question, not a duplicate flashcard entity.

## Lexical serialization
Persist structured Lexical editor-state JSON, not rendered HTML. Add an application document schema version and explicit migration/normalization boundary. Custom node types serialize stable semantic fields: code source/language, LaTeX source and display mode, media asset ID/caption/layout, internal target UUID/optional heading anchor, callout kind/style, and nested layout structure. The server validates envelope/version and size limits. Keep original code and LaTeX source losslessly.

## Nested layouts
Represent columns/splits as custom container nodes with child arrays, orientation, and normalized proportions. Validate minimum section count, bounded nesting, and proportions; keep structural constraints independent of CSS. Resize operations update ratios in serialized state. Drag-and-drop moves blocks between container children using stable editor keys during a session and canonical node data when persisted. Prototype this extension before expanding the block catalog; it is a high-risk editor integration.

## Internal links and anchors
Store links as typed records with stable target UUIDs and optional section anchor IDs; embed target IDs in editor JSON and maintain an indexed relation for backlinks. Heading anchors should be stable IDs persisted on heading nodes rather than regenerated from titles. Renaming does not break links. Resolution checks ownership/availability and reports deleted or inaccessible targets without revealing cross-owner resource existence.

## Autosave and concurrency
Debounce client writes, expose dirty/saving/saved/error states, and flush before navigation where possible. Send monotonically increasing document revision/ETag (`If-Match`); update only if the submitted base revision matches. A conflict returns current revision and leaves local edits intact for recovery/merge. Serialize saves per note in the client and ignore stale responses. The backend transaction atomically saves JSONB and increments revision. Retry transient failures with bounded backoff; never claim saved before server acknowledgement.

## Security and identity
Spring Security protects REST routes. Resolve current owner from authenticated principal, never trust owner IDs from request payloads. Start with a simple local personal-account configuration while keeping ownership columns and authorization checks on every resource. Use DTOs, Bean Validation, centralized errors, pagination, and transaction boundaries.

## Operations
Docker Compose runs PostgreSQL, the API, and an Nginx-served frontend; the Nginx layer serves the SPA and proxies `/api` to the API service. Vite proxies `/api` during development. Flyway is the schema authority; Hibernate validates mappings but does not generate production schema. Actuator health endpoints are limited appropriately. A manual custom-format `pg_dump` workflow is in `scripts/backup-db.sh`; backups need off-machine retention and periodic restore checks before production use. Logs contain identifiers and status, not document contents or secrets.

The modular monolith uses package boundaries as internal module APIs. Keep integration contracts independent of Spring wiring where practical. Use domain events and ports for future extraction; do not distribute modules or add Kafka/Redis until a measured use case calls for asynchronous delivery, caching, or coordination.

## Frontend structure
Feature-oriented modules (`features/knowledge`, `document`, `questions`, `revision`, `search`, `preferences`) over shared UI, API client, and domain types. Keep Lexical plugins/nodes in editor packages organized by block family. The responsive workspace shell composes collapsible navigation, editor, and inspector; use drawers on narrow screens and persist panel dimensions.
