# Knowtree

Knowtree is a personal knowledge and learning platform for structured technical notes, concept links, questions, and revision. Product and architecture documents are in [`docs/`](docs/).

## Current status
Phase 1 foundation is underway. The repository includes a React/TypeScript/Vite workspace shell, Spring Boot API scaffold, PostgreSQL/Flyway schema, and Docker Compose development setup. The displayed note and hierarchy content is static UI scaffolding; persistence-backed features arrive in subsequent phases.

## Run the frontend

```sh
cd frontend
npm install
npm run dev
```

Vite proxies `/api` to `http://localhost:8080`.

## Run the database and API

```sh
cp .env.example .env
docker compose up --build
```

Compose reads the root `.env` for variable interpolation, and both services load it through the Compose `env_file` property. `.env` is ignored by Git; `.env.example` contains local development placeholders only. Change the password before sharing the machine, and do not reuse development credentials in a shared or production environment. The API exposes `/api/health`; database schema is managed by Flyway.

## Brand assets
- `images/lightmode-icon.jpeg`: light appearance reference.
- `images/darkmode-icon.jpeg`: dark appearance reference.
- `images/icon.png`: standalone sprout mark reference.

The shell uses the green/teal botanical direction with restrained typography and accessible light/dark tokens. The supplied images include textured backgrounds and should be evaluated before production icon use.

## Planned stack
React, TypeScript, Vite, Tailwind, Lexical, Spring Boot, and PostgreSQL. See [`docs/IMPLEMENTATION_ROADMAP.md`](docs/IMPLEMENTATION_ROADMAP.md).
