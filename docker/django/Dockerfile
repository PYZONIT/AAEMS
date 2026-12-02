# Django CMS and form-intake API, served by gunicorn.
# Built by docker-compose.yml / docker-compose-prod.yml with the repo root as context.

FROM python:3.14-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /usr/src/app

RUN useradd --create-home --uid 1000 app

# Install Python dependencies
COPY backend/requirements.txt .
RUN pip install -r requirements.txt

# Copy application source
COPY --chown=app:app backend/ .
COPY --chown=app:app --chmod=755 docker/django/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN mkdir -p staticfiles media private \
    && chown -R app:app staticfiles media private

USER app
EXPOSE 8000
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "3", "--access-logfile", "-"]
