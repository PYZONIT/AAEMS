# AAEMS backend — CMS and form intake API

Django + Django REST Framework service for the Ali Allana English Medium School website.

- **CMS**: staff edit site content in the Django admin (`/admin/`).
- **Read API**: the Next.js frontend reads that content from `/api/v1/` when its `CMS_API_URL` is set.
- **Form intake**: the website's forms POST to `/api/v1/`; submissions are stored, emailed to the office and
  handled in the admin. They cannot be read through the public API.

Built with Django 6.1.3, Django REST Framework 3.18.3, Python 3.14.

## Setup (Windows, PowerShell)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
Copy-Item .env.example .env        # then edit .env; DJANGO_DEBUG=true for local work
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py setup_groups
.venv\Scripts\python manage.py seed_content
.venv\Scripts\python manage.py createsuperuser
.venv\Scripts\python manage.py runserver 8000
```

On macOS/Linux use `.venv/bin/python` and `cp`.

The API is then at <http://localhost:8000/api/v1/> and the admin at <http://localhost:8000/admin/>.
Point the frontend at it with `CMS_API_URL=http://localhost:8000/api/v1`.

With no `.env` at all the app refuses to start, because `DJANGO_DEBUG` defaults to false and a secret key is
then required. For local work set `DJANGO_DEBUG=true`.

## Environment variables

Read from the real environment first, then from `backend/.env` (never committed). See `.env.example`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `DJANGO_SECRET_KEY` | none | Required when `DJANGO_DEBUG` is false. A fixed insecure key is used only in debug. |
| `DJANGO_DEBUG` | `false` | `true` for local development. |
| `DJANGO_ALLOWED_HOSTS` | `localhost,127.0.0.1,[::1]` in debug, empty otherwise | Comma-separated host names. |
| `DATABASE_URL` | unset → SQLite at `backend/db.sqlite3` | `postgres://USER:PASSWORD@HOST:PORT/DBNAME` |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000` | Comma-separated frontend origins allowed to call `/api/`. |
| `CSRF_TRUSTED_ORIGINS` | empty | Comma-separated `https://` origins of the admin site, if it sits behind a proxy on another host name. |
| `NOTIFY_EMAIL` | `info@aaems.in` | Where form notifications are sent. |
| `DEFAULT_FROM_EMAIL` | `AAEMS website <no-reply@aaems.in>` | Sender of notifications. |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `EMAIL_USE_TLS` | unset | SMTP settings. With `EMAIL_HOST` unset, mail is printed to the console. |
| `FORM_THROTTLE_RATE` | `10/hour` | Per-IP limit on each form endpoint. |
| `NUM_PROXIES` | unset | Number of trusted reverse proxies, so throttling sees the real client IP. |
| `DJANGO_BEHIND_PROXY` | `false` | `true` when a TLS-terminating proxy sets `X-Forwarded-Proto`. |
| `DJANGO_SECURE_SSL_REDIRECT` | `true` | Redirect HTTP to HTTPS (production only). |

When `DJANGO_DEBUG` is false the app also sets secure session/CSRF cookies and one year of HSTS (with
subdomains and preload).

## Using PostgreSQL

Create a database and a user, then set `DATABASE_URL` and migrate:

```sql
CREATE USER aaems WITH PASSWORD 'choose-a-password';
CREATE DATABASE aaems OWNER aaems;
```

```
DATABASE_URL=postgres://aaems:choose-a-password@localhost:5432/aaems
```

```powershell
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py setup_groups
.venv\Scripts\python manage.py seed_content
```

Percent-encode special characters in the password (`@` → `%40`). Query parameters become connection options,
e.g. `?sslmode=require`.

## Commands

| Command | What it does |
| --- | --- |
| `manage.py createsuperuser` | Create an administrator who can sign in to `/admin/`. |
| `manage.py setup_groups` | Create or refresh the two staff groups (below). Safe to re-run. |
| `manage.py seed_content` | Load the verified site content. Safe to re-run: it only adds what is missing. |
| `manage.py seed_content --reset` | Also overwrite seeded records with the verified content, **discarding admin edits** to them (including re-closing admissions). |
| `manage.py seed_content --images-dir PATH` | Take the photographs from another folder (default `../frontend/public/images`). |
| `manage.py test` | Run the test suite (always on a throwaway database). |
| `manage.py check --deploy` | Django's production checklist; run it with the production environment. |

### What is seeded

Site settings, vacancies, calendar and FAQs come from the text of the live site; facilities and the gallery
mirror the frontend's own data (`frontend/src/data/facilities.ts`, `gallery.ts`), so switching the CMS on shows
the same pages:

- site settings;
- 7 facilities with 18 photographs (copied into `media/facilities/`), map pins for the two places that can be
  recognised on the aerial photograph (smart classrooms, sports grounds), `null` for the rest (the website then uses
  approximate built-in positions, mirrored in `cms/pin_map.py` and kept in step by a test). Editors place a pin by
  clicking the aerial photograph in the facility's admin form ("Place on the campus map");
- 23 gallery photographs in the frontend's order (copied into `media/gallery/`);
- 13 vacancies; 101 calendar items (16 key dates, 7 tentative); 12 FAQs (6 admissions, 6 why-ib).

Website pages need no seeding: until an editor publishes a page, the API serves its defaults (the site's verified wording).

## Admin and staff roles

Give a staff user "Staff status" plus one or both groups:

- **Content editors** — add, change and delete content: site settings, facilities and their images, gallery,
  vacancies, events, FAQs, website pages (edit and publish) and uploaded photos. No access to submissions.
- **Admissions office** — view submissions and change only their status (new / in progress / closed) and
  internal notes. No access to content.

Submissions cannot be created or edited in the admin, and only a superuser can delete them. Each submission
list has "Export selected to CSV". Résumés are stored in `backend/private/` under random names, outside the
public media folder, and can only be downloaded from the job application page in the admin by staff who may
view applications.

## API contract

Base path `/api/v1/`. JSON. No authentication. Trailing slashes are required.

### Read endpoints (GET only)

| Endpoint | Returns | Query parameters |
| --- | --- | --- |
| `site-settings/` | `{admissions_open, admissions_notice}` | – |
| `facilities/` | `[{slug, name, zone, tagline, description, features: [str], order, pin_x, pin_y, images: [{image, alt, order}]}]` — `zone`: `learn` `make` `move` `grow` `live`; `pin_x`/`pin_y`: number 0–100 or `null` | – |
| `gallery/` | `[{id, image, alt, caption, category}]` — `category`: `campus` `learning` `sport` `innovation` `farm` | `category` |
| `vacancies/` | `[{id, title, section, posts}]`, open vacancies only — `section`: `primary` `secondary` `operations` | – |
| `events/` | `{count, next, previous, results: [{id, title, start_date, end_date, category, is_key_date, tentative}]}` — `category`: `holiday` `exam` `ptm` `event` `term`; `end_date` is `null` for one-day items | `category`, `from`, `to` (`YYYY-MM-DD`), `key=1`, `page`, `page_size` (max 500) |
| `faqs/` | `[{id, question, answer, page}]` | `page` = `admissions` or `why-ib` |
| `pages/<slug>/` | the page's published content, `{section: {field: value}}`, with photographs resolved to URLs. `?draft=1` returns the draft and needs the `X-CMS-Secret` header | – |
| `preview/verify/` | checks a preview token from the editor (needs `X-CMS-Secret`) | – |

Notes:

- Image fields are absolute URLs.
- `events/` is the only paginated endpoint (100 per page, ordered by start date). The seeded calendar has 101
  items, so either follow `next` or ask for `?page_size=500`.
- `from`/`to` select items that overlap the range, so a holiday in progress on the `from` date is included.
- An unknown `category`/`page` value or a malformed date returns `400`.

### Form endpoints (POST only)

`*` = required. Send JSON (or form-encoded); `job-applications/` must be `multipart/form-data`.

| Endpoint | Fields (maximum length) |
| --- | --- |
| `enquiries/` | `name*` (120), `email*` (254), `phone` (30), `grade` (50), `topic` (100), `residency` (50), `message` (3000) |
| `visit-requests/` | `name*` (120), `email*` (254), `phone` (30), `grade` (50), `preferred_date` (`YYYY-MM-DD`, today or later, optional), `preferred_time` (`morning` / `afternoon` / `none`, default `none`), `message` (3000) |
| `contact-messages/` | `first_name*` (80), `last_name*` (80), `email*` (254), `phone` (30), `enquiry_type*` (100), `child_age_grade` (100), `message*` (5000) |
| `job-applications/` | `name*` (120), `email*` (254), `phone` (30), `role*` (200), `cover_note*` (10000), `lesson_url` (URL, 500), `resume*` (file: PDF, DOC or DOCX, at most 5 MB) |

Responses:

- `201 {"id": 12, "detail": "Thank you. …"}` on success.
- `400 {"field": ["message", …]}` on validation errors (standard DRF shape).
- `429` with a `Retry-After` header after 10 requests per hour from one IP to one endpoint.
- `405` for anything other than POST. Submissions are never returned by the API.

Other behaviour:

- `phone`, when given, must be 6–30 characters of digits, spaces and `+ - ( ) .`
- `topic`, `residency`, `grade`, `enquiry_type` and `role` are free text; the API stores what the form sends.
- Honeypot: every form accepts a hidden `website` field that must stay empty. If it is filled the API answers
  `201` with `"id": null`, stores nothing and sends no email.
- The résumé is checked three ways: file extension, the content type the browser declares, and the file's
  actual leading bytes (a DOCX must also be a real Word archive).
- Each stored submission triggers an email to `NOTIFY_EMAIL` with reply-to set to the sender. If the mail
  cannot be sent the error is logged and the request still succeeds.

## Deployment notes

- Set `DJANGO_DEBUG=false`, a real `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `DATABASE_URL`,
  `CORS_ALLOWED_ORIGINS` and the SMTP variables, then run `manage.py check --deploy`.
- Django does not serve files in production. Run `manage.py collectstatic` and have the web server serve
  `staticfiles/` at `/static/` and `media/` at `/media/`. Never expose `private/`.
- Throttle counters are kept in each worker process's memory. With more than one worker, configure a shared
  cache in `config/settings.py` (`CACHES`) so the limit is enforced across all of them.
- Back up the database, `media/` and `private/`.
