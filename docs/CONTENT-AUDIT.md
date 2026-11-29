# Content audit and sitemap

Source: the official site, `https://aaems.in/`, downloaded in full on 26 November 2026
(nine pages listed in its `sitemap.xml`; `book-a-visit.html` does not exist there and returns 404).
All school facts on the new site come from those pages. Nothing has been invented: where the school
has not published something (fees, admission dates, leadership names, social media), the new site
says what the old one says, or leaves it out.

## Old site → new site

| Old page | What it contains | New route |
| --- | --- | --- |
| `index.html` | Hero, facts, philosophy, vision and mission, story, two stages, campus life, values, gallery, admissions, enquiry form | `/` |
| `about.html` | Story, vision and mission, four beliefs, three convictions, leadership approach | `/about` |
| `why-ib.html` | Why the school chose the PYP, what the IB is, fit with the school's tradition, access, what changes, teachers, candidacy status, parent questions | `/why-ib` |
| `academics.html` | Two stages, the Primary Years (PYP candidacy), six themes, how we teach, the Secondary Years, languages, learner profile | `/academics` (anchors `#primary`, `#secondary`) |
| `campus.html` | Activities, living campus, sports, robotics, farm, wellbeing and hostels, spaces for learning | `/campus` (interactive explorer) and `/campus-life` (activities, boarding `#boarding`, gallery `#gallery`) |
| `admissions.html` | Status (closed), reasons, four-step process, entry points, fees and boarding, FAQs, contacts | `/admissions` (anchor `#fees`) |
| `calendar.html` | Key dates, month-by-month list for 2026–27, live Google Calendar | `/calendar` |
| `careers.html` | Mission, the honest version, the offer, fit, 13 open roles, how to apply | `/careers` |
| `contact.html` | Address, phones, email, contact form, map link | `/contact` |
| — (new) | Visit booking, composed only from visit wording on the old site | `/book-a-visit` |

Old `.html` addresses are redirected permanently to the new routes (`/about.html` → `/about`,
`/campus.html` → `/campus`, and so on) in `frontend/next.config.ts`.

## Verified facts used across the site

- **Name and place:** Ali Allana English Medium School (AAEMS), Akkalkuwa, Dist. Nandurbar, Maharashtra — 425415, India.
- **Parent organisation:** a school of Jamia Islamia Ishaatul Uloom, Akkalkuwa — "a trust that has served education for close to half a century".
- **Structure:** English medium, co-educational, Grades 1–10. Grades 1–5 primary; Grades 6–10 follow the Maharashtra State Board. Early years are offered separately at GM Vastanvi Islamic Montessori (GMVIM).
- **IB status:** Candidate School* for the IB Primary Years Programme (Grades 1–5 only) since October 2026. Not an IB World School. No MYP or Diploma Programme. The official candidacy statement appears verbatim in the footer of every page, and every "Candidate School*" links to it.
- **Languages:** English medium; Hindi and Marathi taught; Urdu optional.
- **Boarding:** Std 6–10, separate hostels for boys and girls; Grades 1–5 are day scholars.
- **Admissions:** closed for now; by entrance examination; four steps; documents listed in the FAQ. Fees are available from the school office only.
- **Contact:** 96739 67712 / 91256 72991 · info@aaems.in.
- **Motto:** Rooted in Faith · Driven by Excellence · Committed to Justice. Pillars: Knowledge · Character · Service.

## Not available on the official site (so not on the new one)

- Leadership or staff names; founding year; student or staff numbers.
- Fee amounts, admission deadlines, entrance-examination dates for the next year.
- Dining facilities, science or computer laboratories as named facilities (the site names smart
  classrooms, the library and reading room, the robotics lab, sports grounds, the swimming pool,
  the organic farm and the hostels — these are the seven spaces in the campus explorer).
- Social media accounts, videos, brochures, a campus plan.

See `ASSET-INVENTORY.md` for the list of what the school still needs to supply.
