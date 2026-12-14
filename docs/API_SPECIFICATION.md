# API Specification (Initial Contract)

Base path: `/api`; JSON DTOs; UUID resource identifiers; owner derived from authenticated principal. Use consistent problem responses with stable error code, message, field errors, and request ID.

## Groups
- `/auth`: local session/login/logout/current user, according to selected deployment auth mode.
- `/knowledge-spaces`, `/knowledge-nodes`: list/create/update/archive/delete, children, duplicate, move, reorder. Move body includes destination parent and optional ordering anchor; reject cycles and invalid parent kinds.
- `/documents/{noteId}`: get structured content and revision; `PUT` autosave with expected revision/ETag; conflict returns 409/412 and current revision metadata.
- `/media`: multipart upload, metadata lookup, authorized streaming/download, deletion/replacement.
- `/links`: resolve stable target/section, outgoing links, backlinks, broken-link report.
- `/questions`, `/flashcards`: CRUD/filter; flashcards query favorites rather than duplicate resources.
- `/revision-sessions`: create ordered session, start, record assessment, advance/complete, history.
- `/search`: query, filters, grouped paginated results, snippets.
- `/preferences`: read/update validated preferences and favorite colors.

## API rules
Validate DTOs at boundaries, return 201 plus Location for creation, 204 for empty deletion, 404 for unavailable owner-scoped resources, and 409 for domain conflicts. Paginate collections. Do not return JPA entities, internal storage keys/paths, or cross-owner existence details. Document endpoints expose schema version and revision. Upload endpoints enforce configured size, content-type inspection, and ownership.
