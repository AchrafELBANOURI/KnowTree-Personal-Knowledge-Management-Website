# API Specification (Initial Contract)

Base path: `/api`; JSON DTOs; UUID resource identifiers; owner derived from authenticated principal. The health endpoint is public. Other API endpoints require the configured local HTTP Basic identity at this stage. Use consistent problem responses with stable error code, message, field errors, and request ID.

## Current foundation endpoint
- `GET /api/health`: public liveness response with service name and timestamp.
- `GET /actuator/health`: limited health response for local orchestration.

## Groups
- `/auth`: planned durable login/logout/current-user endpoints; Phase 1 currently protects non-health API routes with a local environment-configured HTTP Basic identity.
- `/knowledge-nodes`: owner-scoped list and recursive `/tree`; create (`SPACE`, `FOLDER`, `NOTE`), rename, move, reorder sibling IDs, duplicate, archive subtree, and delete subtree. Parent ownership/kind and cycle rules are enforced. The current UI exposes these operations using simple prompts; richer dialogs can follow.
- `/documents/{noteId}`: get structured content and revision; `PUT` autosave with expected revision/ETag; conflict returns 409/412 and current revision metadata.
- `/media`: multipart upload, metadata lookup, authorized streaming/download, deletion/replacement.
- `/links`: resolve stable target/section, outgoing links, backlinks, broken-link report.
- `/questions`, `/flashcards`: CRUD/filter; flashcards query favorites rather than duplicate resources.
- `/revision-sessions`: create ordered session, start, record assessment, advance/complete, history.
- `/search`: query, filters, grouped paginated results, snippets.
- `/preferences`: read/update validated preferences and favorite colors.

## API rules
Validate DTOs at boundaries, return 201 plus Location for creation, 204 for empty deletion, 404 for unavailable owner-scoped resources, and 409 for domain conflicts. Paginate collections. Do not return JPA entities, internal storage keys/paths, or cross-owner existence details. Document endpoints expose schema version and revision. Upload endpoints enforce configured size, content-type inspection, and ownership.
