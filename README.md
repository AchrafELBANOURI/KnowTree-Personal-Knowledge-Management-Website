# Knowtree

Knowtree is a personal knowledge and learning platform for structured technical notes, concept links, questions, and revision. Product and architecture documents are in [`docs/`](docs/).

## Current status
Phase 1 foundation is complete. The repository includes a React/TypeScript/Vite workspace shell, Redux Toolkit/RTK Query, React Router, React Hook Form/Zod sign-in, Tailwind CSS, Framer Motion, Spring Boot API with a local security foundation, PostgreSQL/Flyway schema, Docker Compose, and an Nginx production frontend. The displayed note and hierarchy remain UI scaffolding; persistence-backed features arrive in subsequent phases.

## Run the frontend

```sh
cd frontend
npm ci
npm run dev
```

Vite proxies `/api` to `http://localhost:8080`.

## Run the database and API

```sh
cp -n .env.example .env
docker compose up --build
```

Compose reads the root `.env` for variable interpolation, and both services load it through the Compose `env_file` property. `.env` is ignored by Git; `.env.example` contains local development placeholders only. Change the password before sharing the machine, and do not reuse development credentials in a shared or production environment. The frontend is available at `http://localhost:3000`; the API exposes `/api/health`; database schema is managed by Flyway. The local sign-in dialog verifies HTTP Basic credentials through `/api/auth/me`. The identity is configured by `KNOWTREE_AUTH_USERNAME` and `KNOWTREE_AUTH_PASSWORD` in `.env`; the password remains in Redux memory only for the current browser session. This single-user local foundation is not a production account system. Use TLS before exposing authenticated endpoints beyond localhost.

## Database backups

Create a custom-format PostgreSQL backup while the Compose services are running:

```sh
./scripts/backup-db.sh
```

The script writes timestamped dumps under `backups/` (ignored by Git). For a restore drill, restore the dump into a separate empty database (never over the live database) with `docker compose exec -T db sh -c 'createdb -U "$POSTGRES_USER" knowtree_restore_check && pg_restore --no-owner --no-acl -U "$POSTGRES_USER" -d knowtree_restore_check' < backups/your-backup.dump`. Keep copies outside this machine and test restores before relying on the app for important data.

## Brand assets
- `images/lightmode-icon.jpeg`: light appearance reference.
- `images/darkmode-icon.jpeg`: dark appearance reference.
- `images/icon.png`: standalone sprout mark reference.

The shell uses the green/teal botanical direction with restrained typography and accessible light/dark tokens. The supplied images include textured backgrounds and should be evaluated before production icon use.

## Planned stack
React, TypeScript, Vite, Redux Toolkit, RTK Query, React Router, Lexical, Spring Boot, and PostgreSQL. See [`docs/IMPLEMENTATION_ROADMAP.md`](docs/IMPLEMENTATION_ROADMAP.md).
