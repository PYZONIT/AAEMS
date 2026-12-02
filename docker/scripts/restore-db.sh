#!/usr/bin/env bash
# Restore a PostgreSQL backup (e.g. made with DBeaver or backup-db.sh) into the aaems_postgres container.
# Handles custom-format (PGDMP) and plain .sql dumps, including dumps made with
# newer pg_dump versions than the server (Postgres 16).
#
# Usage: restore-db.sh /path/to/backup-file
# WARNING: replaces the entire current database.
# Uploads: docker exec -i aaems_django tar -xf - -C /usr/src/app < aaems_media-XXXX.tar
set -euo pipefail

BACKUP="${1:?Usage: restore-db.sh /path/to/backup-file}"
APP_DIR="$(cd "$(dirname "$(readlink -f "$0")")/../.." && pwd)"
COMPOSE="docker compose -f $APP_DIR/docker-compose-prod.yml"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

[ -f "$BACKUP" ] || { echo "File not found: $BACKUP"; exit 1; }
# Read only the database settings: prod.env is not a shell script (values such as
# "AAEMS website <no-reply@aaems.in>" are not valid shell).
env_value() { grep -E "^$1=" "$APP_DIR/environments/prod.env" | tail -1 | cut -d= -f2-; }
POSTGRES_USER="$(env_value POSTGRES_USER)"
POSTGRES_DB="$(env_value POSTGRES_DB)"

echo "==> Preparing backup..."
cp "$BACKUP" "$WORK/in"
if [ "$(head -c 5 "$WORK/in")" = "PGDMP" ]; then
    # Custom format: convert to plain SQL with the newest client (reads any older format too)
    docker run --rm -v "$WORK:/w" postgres:17 \
        pg_restore --no-owner --no-privileges -f /w/restore.sql /w/in
else
    cp "$WORK/in" "$WORK/restore.sql"
fi
# Remove commands that Postgres 16's psql does not understand
sed -i -e '/^SET transaction_timeout/d' -e '/^\restrict /d' -e '/^\unrestrict /d' "$WORK/restore.sql"

echo "==> Stopping web app..."
$COMPOSE stop web

echo "==> Recreating database $POSTGRES_DB..."
docker exec aaems_postgres psql -q -U "$POSTGRES_USER" -d postgres \
    -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '$POSTGRES_DB' AND pid <> pg_backend_pid();" >/dev/null
docker exec aaems_postgres psql -q -U "$POSTGRES_USER" -d postgres -c "DROP DATABASE IF EXISTS \"$POSTGRES_DB\";"
docker exec aaems_postgres psql -q -U "$POSTGRES_USER" -d postgres -c "CREATE DATABASE \"$POSTGRES_DB\";"

echo "==> Restoring data..."
docker exec -i aaems_postgres psql -v ON_ERROR_STOP=1 -q -U "$POSTGRES_USER" -d "$POSTGRES_DB" \
    < "$WORK/restore.sql" >/dev/null

echo "==> Starting web app (runs migrations on start)..."
$COMPOSE start web

echo "==> Check:"
docker exec aaems_postgres psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c \
    "SELECT (SELECT count(*) FROM auth_user) AS users,
            (SELECT count(*) FROM intake_enquiry) AS enquiries,
            (SELECT count(*) FROM intake_jobapplication) AS job_applications,
            (SELECT count(*) FROM cms_galleryimage) AS gallery_images,
            (SELECT max(created_at) FROM intake_enquiry) AS newest_enquiry;"
echo "==> Done. Restore completed successfully."
