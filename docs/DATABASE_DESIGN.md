# Database Design

## Entity relationships

```mermaid
erDiagram
  USERS ||--o{ KNOWLEDGE_NODES : owns
  KNOWLEDGE_NODES ||--o{ KNOWLEDGE_NODES : parent_of
  KNOWLEDGE_NODES ||--o| DOCUMENTS : note_document
  USERS ||--o{ MEDIA_ASSETS : owns
  DOCUMENTS ||--o{ INTERNAL_LINKS : source
  KNOWLEDGE_NODES ||--o{ INTERNAL_LINKS : target
  KNOWLEDGE_NODES ||--o{ NODE_TAGS : tagged
  TAGS ||--o{ NODE_TAGS : applied
  DOCUMENTS ||--o{ QUESTIONS : contains
  USERS ||--o{ REVISION_SESSIONS : creates
  REVISION_SESSIONS ||--o{ REVISION_SESSION_QUESTIONS : orders
  QUESTIONS ||--o{ REVISION_SESSION_QUESTIONS : selected
  QUESTIONS ||--o{ QUESTION_REVIEW_HISTORY : reviewed
  USERS ||--o| USER_PREFERENCES : configures
```

## Entities and constraints
- `users`: UUID, unique normalized login, password hash/status, timestamps.
- `knowledge_nodes`: UUID, owner FK, nullable parent self-FK, kind enum/check, title, sort key, archived timestamp, timestamps. Root iff SPACE; a composite `(parent_id,owner_id)` foreign key prevents cross-owner parent links. Parent-kind and cycle invariants are checked transactionally. Index `(owner_id,parent_id,sort_key)` and `(owner_id,kind)`.
- `documents`: UUID, unique `note_node_id` FK, `content_json JSONB`, schema version, revision bigint, timestamps. Keep note title out of this table.
- `media_assets`: UUID, owner, opaque storage key, media type, size, checksum, dimensions/duration, timestamps; never store user-supplied paths.
- `internal_links`: UUID, owner, source document, target node, optional stable heading anchor, link type and timestamps. Index target for backlinks and source for outgoing links.
- `tags` and `node_tags`: owner-scoped normalized names and unique `(node_id,tag_id)` association.
- `questions`: UUID, owner, note/document, prompt/answer representation, favorite, difficulty/status, last-reviewed, timestamps.
- `revision_sessions`: UUID, owner, title, options, start/completion timestamps, elapsed time.
- `revision_session_questions`: session, question, ordinal, attempt result/time; enforce unique ordinal and applicable session/question rules.
- `question_review_history`: append-only review event with optional session, self-rating, duration, reviewed timestamp.
- `user_preferences`: one row per owner; theme, sidebar state/sizes, validated preference payload.
- `favorite_colors`: owner, color value, semantic slot/order and uniqueness constraints.

UUIDs provide stable public identifiers and future-safe references. Ownership columns are repeated on user-owned records to support authorization predicates and indexing. Parent IDs encode an unbounded hierarchy; recursive CTEs handle descendants. JSONB is limited to versioned editor structure and flexible preferences; frequently filtered facts remain relational. Review history is append-only. Use explicit FK deletion policies and favor soft archive for recoverable content. Flyway migrations define all schema changes.
