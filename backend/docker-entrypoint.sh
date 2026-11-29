#!/bin/sh
# Prepares the database and static files, then runs the container command (gunicorn by default).
set -e

python manage.py migrate --noinput
python manage.py collectstatic --noinput --verbosity 0
python manage.py setup_groups

exec "$@"
