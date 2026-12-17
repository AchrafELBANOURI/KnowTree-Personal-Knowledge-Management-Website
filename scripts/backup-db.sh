#!/usr/bin/env sh
set -eu

backup_dir="${1:-backups}"
timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
backup_file="${backup_dir%/}/knowtree-${timestamp}.dump"
mkdir -p "$backup_dir"
docker compose exec -T db sh -c 'pg_dump --format=custom --no-owner --no-acl -U "$POSTGRES_USER" -d "$POSTGRES_DB"' > "$backup_file"
printf 'Database backup created: %s\n' "$backup_file"
