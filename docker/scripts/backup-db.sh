#!/usr/bin/env bash
# Daily backup of the aaems_postgres database and the uploads (media/ and private/ résumés). Run from cron.
# Keeps the last $KEEP_DAYS days in $BACKUP_DIR.
set -euo pipefail

APP_DIR="$(cd "$(dirname "$(readlink -f "$0")")/../.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-/root/backups}"
KEEP_DAYS="${KEEP_DAYS:-14}"
STAMP="$(date +%Y%m%d-%H%M)"

# Read only the database settings: prod.env is not a shell script (values such as
# "AAEMS website <no-reply@aaems.in>" are not valid shell).
env_value() { grep -E "^$1=" "$APP_DIR/environments/prod.env" | tail -1 | cut -d= -f2-; }
POSTGRES_USER="$(env_value POSTGRES_USER)"
POSTGRES_DB="$(env_value POSTGRES_DB)"
mkdir -p "$BACKUP_DIR"

# Database
FILE="$BACKUP_DIR/aaems-$STAMP.dump"
docker exec aaems_postgres pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB" > "$FILE.tmp"
mv "$FILE.tmp" "$FILE"
echo "$(date '+%F %T') backup OK: $FILE ($(du -h "$FILE" | cut -f1))"

# Uploads live in Docker volumes, so read them through the Django container
# (images are already compressed, so plain tar; low priority to not affect the site)
MEDIA="$BACKUP_DIR/aaems_media-$STAMP.tar"
nice -n 19 docker exec aaems_django tar -cf - -C /usr/src/app media private > "$MEDIA.tmp"
mv "$MEDIA.tmp" "$MEDIA"
echo "$(date '+%F %T') backup OK: $MEDIA ($(du -h "$MEDIA" | cut -f1))"

find "$BACKUP_DIR" \( -name 'aaems-*.dump' -o -name 'aaems_media-*.tar' \) -mtime +"$KEEP_DAYS" -delete
