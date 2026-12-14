# Editor Architecture

Lexical is the editor state engine. The persisted artifact is versioned Lexical JSON with semantic custom nodes, never HTML as the source of truth. A serializer boundary performs schema upgrades and rejects unsupported versions while retaining source values.

## Layers
1. Editor shell: edit/read mode, command routing, selection, history, save state.
2. Reusable toolbar and contextual toolbar: formatting commands and insertion actions.
3. Node packages: text/headings, lists, quote/callout, code, math, media, tables, internal links, and layout containers.
4. Services: upload assets, resolve targets, autosave revisions, and export structured content.

Custom node JSON must be deterministic and include a node schema version where its shape can evolve. Code nodes preserve source/language; CodeMirror provides editing and Shiki may render read mode. Math nodes preserve LaTeX and render via KaTeX. Media nodes reference opaque asset UUIDs. Heading nodes carry stable section UUIDs. Layout nodes nest Lexical children and store orientation/proportions as structured data.

## Risks and sequence
The hardest areas are nested container editing/selection, drag-and-drop across editor subtrees, table interactions, and consistent serialization/migration. Validate one two-column container round-trip, keyboard navigation, resize serialization, and cross-section block movement before implementing arbitrary nesting. Limit custom DOM mutation; use Lexical commands and node transforms. Keep uploads external to JSON and handle deleted media gracefully.

## Accessibility
Every toolbar action has a label, focus state, and keyboard equivalent where practical. Resizable split handles expose separator semantics and keyboard adjustment. Read mode remains navigable by headings and links. Editor errors and save conflicts are announced accessibly.
