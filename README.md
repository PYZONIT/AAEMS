# Ali Allana English Medium School — website

The website of AAEMS, Akkalkuwa: a Next.js frontend and a Django backend that acts as the
school's CMS and receives its forms.

```
frontend/   Next.js (App Router, TypeScript) — the public site
backend/    Django + Django REST Framework — CMS (Django admin) and form intake API
docs/       Content audit, sitemap and asset inventory
```

## Run the site

```
cd frontend
npm install
npm run dev          # http://localhost:3000
npm run build && npm run start   # production build
```

The frontend runs on its own. Without a backend, pages use the verified content in
`frontend/src/data`, and forms open the visitor's email app addressed to the school office.

## Run with Docker

The whole stack runs with Docker Compose, laid out like our other projects. Only `docker` is needed;
no local Node or Python.

```
docker-compose.yml          local stack, settings in environments/dev.env (committed, no secrets)
docker-compose-prod.yml     server stack with HTTPS, settings in environments/prod.env (git-ignored)
docker/django/Dockerfile    Django + gunicorn image
docker/nextjs/Dockerfile    Next.js image
docker/nginx/               nginx.conf (local) and nginx.prod.conf (Let's Encrypt)
docker/scripts/             backup-db.sh and restore-db.sh
```

### Locally

```
docker compose up -d --build      # http://localhost
```

First time only — create an admin login and load the school's content into the CMS:

```
docker compose exec web python manage.py createsuperuser
docker compose exec web python manage.py seed_content
```

The admin is then at <http://localhost/admin/>. `seed_content` leaves records edited in the admin
alone; `seed_content --reset` overwrites them with the content in `backend/cms/seed/`.

| Service  | Container        | What it runs                                       | Reached at |
| -------- | ---------------- | -------------------------------------------------- | ---------- |
| `nginx`  | `aaems_nginx`    | front door                                         | `http://localhost` (80) |
| `nextjs` | `aaems_nextjs`   | Next.js production server (`output: "standalone"`) | via nginx, all paths except below |
| `web`    | `aaems_django`   | Django + gunicorn; migrates on every start         | via nginx: `/api/`, `/admin/`, `/static/`, `/media/` |
| `db`     | `aaems_postgres` | PostgreSQL 16                                      | `localhost:5432` (prod: server's localhost only, use an SSH tunnel) |
| `redis`  | `aaems_redis`    | Redis 7, Django's cache (shared form throttling)   | `localhost:6379` (prod: internal only) |

- Forms post to `/api/v1` on the same address, so no CORS set-up is needed.
- Uploads (`/media/`) and the admin's static files are served by nginx from named volumes.
  Résumés go to the `aaems_private_volume` volume and are never served.
- `docker compose down` keeps the data volumes; `docker compose down -v` deletes them.
- After changing code: `docker compose up -d --build`. For day-to-day frontend work `npm run dev`
  is faster than rebuilding the image.

### On the server

```
cp environments/prod.env.example environments/prod.env    # set POSTGRES_PASSWORD and DJANGO_SECRET_KEY
docker compose -f docker-compose-prod.yml up -d --build
```

The site is set up for **https://demo.aaems.in**:

1. DNS: add an `A` record `demo` → the server's IP address (at the aaems.in DNS provider).
2. Certificate, before nginx starts (port 80 must be free):
   `certbot certonly --standalone -d demo.aaems.in`
3. Start the stack (above), then create the admin and seed content with
   `docker compose -f docker-compose-prod.yml exec web python manage.py ...`.
4. Renewal: `certbot renew --webroot -w /var/www/certbot --deploy-hook "docker exec aaems_nginx nginx -s reload"`
   from cron.

### CI/CD

`.github/workflows/ci-cd.yml` runs on every push and pull request: Django checks and tests (Postgres +
Redis), frontend lint and build, and the whole Docker stack built and started from scratch. When
`master` is pushed (or a pull request is merged into it) and everything passes, it SSHes into the VPS, pulls the branch into
`~/aaems` and rebuilds the stack, then checks that https://demo.aaems.in answers. It needs the repo
secrets `KVM_HOST`, `KVM_USER` and `KVM_SSH_KEY` (same names as gc-portal); without them the deploy is
skipped. It can also be run by hand from the Actions tab.

`nginx.prod.conf` sends `X-Robots-Tag: noindex` so the demo stays out of search results. To move to
the main domain, change the host names in `nginx.prod.conf` and `environments/prod.env` and drop that line.

Backups: run `docker/scripts/backup-db.sh` from cron (database plus `media/` and `private/`, kept 14
days in `/root/backups`). `docker/scripts/restore-db.sh <file>` replaces the database with a backup.

## Run the CMS and connect it

Setup, environment variables and the API contract are in [`backend/README.md`](backend/README.md).
Once the backend is running (by default on port 8000), create `frontend/.env.local`:

```
CMS_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

- `CMS_API_URL` — the server reads every page's wording and photographs, campus spaces, the gallery,
  vacancies, the calendar, FAQs and the admissions status from the CMS. Anything the CMS does not have
  falls back to the defaults in the code (`src/content/defaults.json`, `src/data`).
- `CMS_SHARED_SECRET` (optional, same value as the backend's) — turns on the editor's **Preview** button
  and makes a published change appear at once instead of within the hour.
- `NEXT_PUBLIC_API_URL` — forms (enquiry, campus visit, contact, job application) are saved in the
  CMS and the office is emailed. If the backend cannot be reached, the form falls back to email.

## Website pages (the page editor)

Admin → **Website pages** lists every page of the site. Editors change the wording and photographs inside
the existing design: headlines, paragraphs, cards, buttons, photographs (from the school's library or an
upload, with a focal point), and can hide optional sections. Changes save as a draft automatically;
**Preview** shows the draft on the real site; **Publish** puts it live; **History** restores any earlier
version. Contact details, the key facts strip, the footer and the announcement are under
**Site-wide details**; the menu and the footer's link columns under **Menu & footer links**; the wording of
the enquiry, visit, contact and job application forms under **Forms**.

For developers:
- Each page's fields and their defaults (today's verified wording) are defined in
  `backend/cms/pages/<page>.py`. After changing a schema run
  `python manage.py export_content` in `backend/`: it regenerates `frontend/src/content/defaults.json` and
  `types.ts` (a test fails if they are stale).
- The frontend reads a page with `getPage("<slug>")` (`src/lib/content.ts`); text fields support
  `*accent*`, `**bold**`, `[link](/path)` and `[*]` (the IB candidacy asterisk), rendered by
  `src/components/Text.tsx`.
- On the server: copy `environments/cms.env.example` to `environments/cms.env` and set the secret, then
  run `python manage.py setup_groups` once so the Content editors group can edit and publish pages.

## How the frontend is organised

- `src/app/` — one folder per page: `/`, `/about`, `/why-ib`, `/academics`, `/campus`,
  `/campus-life`, `/admissions`, `/book-a-visit`, `/calendar`, `/careers`, `/contact`;
  plus `sitemap.ts`, `robots.ts` and `not-found.tsx`.
- `src/components/` — header, footer, page building blocks (`Blocks.tsx`), the campus explorer,
  the gallery and the forms.
- `src/sections/home/` — the homepage sections.
- `src/data/` — verified school content and the image manifest. **School facts live here and come
  only from the official site; do not add facts the school has not published.**
- `src/styles/` — the design system: `tokens.css` (colour, type, spacing, motion), `base.css`,
  `components.css`, then page styles. Tailwind utilities are available on top.
- `src/lib/site.js` — navigation, gallery and all scroll-driven motion (GSAP, ScrollTrigger, Lenis).
- `src/lib/cms.ts`, `src/lib/api.ts` — reading from the CMS and delivering forms.
- `public/images/` — original photographs and logos; `public/images/opt/` holds the resized WebP copies.

### Two decisions worth knowing

1. **Pages are separate documents.** Links are ordinary `<a>` elements rather than client-side
   route changes. The scroll-driven motion (pinned sections, smooth scrolling) is set up once per
   page load, a curtain covers the change of page, and the browser's own history and scroll
   restoration keep working. Every page is prerendered, so navigation stays fast.
2. **The motion script starts from each page, not the layout.** `<SiteScripts />` is the last
   element of every page so that it runs only after React has attached to that page's markup.
   A new page must include it, and its sections must be direct children of the page.

### IB wording

AAEMS is a **Candidate School\*** for the IB Primary Years Programme (Grades 1–5). It is not an IB
World School. Keep the candidacy wording exactly as written, keep the asterisk linking to the
statement in the footer, and do not extend the IB name to other grades or programmes.
