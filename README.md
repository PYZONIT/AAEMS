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

## Run the CMS and connect it

Setup, environment variables and the API contract are in [`backend/README.md`](backend/README.md).
Once the backend is running (by default on port 8000), create `frontend/.env.local`:

```
CMS_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

- `CMS_API_URL` — the server reads campus spaces, the gallery, vacancies, the calendar and the
  admissions status from the CMS (cached for a few minutes). Anything the CMS does not have falls
  back to `frontend/src/data`.
  Long-form page copy (About, Why IB, Academics, Careers narrative) and the FAQs currently live in the
  code, not the CMS; the backend already serves `faqs/` and `content/` for when they are wired in.
- `NEXT_PUBLIC_API_URL` — forms (enquiry, campus visit, contact, job application) are saved in the
  CMS and the office is emailed. If the backend cannot be reached, the form falls back to email.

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
