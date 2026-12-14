# Knowtree Product Requirements

## Vision
Knowtree is a personal knowledge and learning platform for structuring technical knowledge, authoring rich notes, connecting concepts, and reviewing questions over time. The initial release is personal-use software with owner-scoped data and a clean path to multiple users.

## Users and outcomes
The initial user organizes a growing technical library, writes structured documents, finds relationships between concepts, and actively recalls what they learned. The app must remain usable with a large hierarchy and preserve work reliably.

## Functional scope
- Knowledge Spaces contain folders and notes; folders may recursively contain folders and notes; notes are leaves.
- Users can create, rename, move, reorder, duplicate, archive, and delete nodes with validation and confirmation for destructive actions.
- Notes support structured Lexical documents, editing and reading modes, metadata, autosave, outline, tags, links, and learning status.
- Questions belong to notes; favorites are the flashcard collection; review sessions record self-assessments and history.
- Search covers hierarchy, documents, tags, questions, and answers.
- Themes, responsive three-panel workspace, collapsible sidebars, and persisted preferences are required.
- Media is stored outside document JSON behind a storage abstraction. Markdown, PDF, and HTML export are planned.

## Non-functional requirements
- Preserve document source and stable identifiers; never silently discard edits.
- Validate inputs and ownership at API boundaries; never expose storage paths.
- Use migrations, explicit domain validation, accessible controls, and responsive layouts.
- Open-source dependencies only, with licenses checked before adoption.
- AI functionality is out of scope; content access services should permit future authorized retrieval.

## Initial release exclusions
Multi-tenant administration, paid services, AI features, arbitrary HTML document storage, and production cloud storage integration are excluded. The architecture must not prevent later additions.

## Acceptance direction
The first usable release should support creating a space, nested folder, and note; editing and reopening a structured document; linking notes; managing questions and favorites; and completing a review session without losing data.
