# Asset inventory

Every photograph and logo on the site comes from the official website, `https://aaems.in/images/`.
Originals are kept unchanged in `frontend/public/images/`; resized WebP copies used by the pages are in
`frontend/public/images/opt/` (`<name>-<width>.webp`). The manifest the code reads is
`frontend/src/data/images.ts`.

Audited on 26 November 2026 by downloading all nine pages of the live site and listing every image,
video and document they reference. The live site references **no videos, no PDFs or brochures, no
campus plan and no 3D model** — only the images below.

## Photographs

| File | Original size | Subject | Used on | Desktop / mobile |
| --- | --- | --- | --- | --- |
| `hero-aerial.jpg` | 1500×765 | Aerial view of the school building and lawns | Home hero, campus explorer stage, gallery | Both (soft above ~1600px wide) |
| `campus-wide.jpg` | 1536×531 | Wide aerial of the campus and surrounding fields | Campus page hero, gallery | Both; panoramic crop suits desktop best |
| `hero-entrance.jpg` | 1500×1000 | Main entrance | Home hero, About hero, closing sections, gallery | Both |
| `ali-allana.jpg` | 1500×974 | Main building, approach lined with flags | Home and About "story", gallery | Both |
| `hero-1.jpg` | 1600×750 | Lawns and tree-lined walk from an upper floor | Home story inset, campus page, hostels entry in explorer | Both |
| `hero-2.jpg` | 1600×750 | Open school grounds | Reserve (not currently placed) | Both |
| `hero-3.jpg` | 1600×750 | Tree-lined walk beside the lawn | Home admissions background, closing sections, gallery | Both |
| `sports.jpg` | 600×400 | Grounds and tree-lined path | Campus page, gallery | Mobile / small frames only |
| `library-reading-room.jpg` | 1600×1189 | Students choosing books in the library | Home hero, explorer, Campus Life, gallery | Both |
| `values-caring.jpg` | 1400×1050 | Teacher leading a primary session at a touch panel | Home philosophy, explorer (classrooms), Campus Life, gallery | Both |
| `primary-years.jpg` | 900×1428 | Primary student reading at a table | Home philosophy, Academics, explorer (library), gallery | Both (portrait) |
| `boy-reading-book.jpg` | 600×400 | Student reading a picture book | Home academics, About, gallery | Small frames only |
| `group-study.jpg` | 600×400 | Students studying in a circle | Home academics, Academics, Why IB, gallery | Small frames only |
| `classroom.png` | 600×450 | Classroom with touch panel and whiteboard | Explorer (classrooms) | Small frames only |
| `classroom-3.png` | 500×325 | Classroom with interactive display | Home campus strip, explorer, gallery | Small frames only |
| `activity-robotics.jpg` | 800×600 | Students building a robotics project | Home campus strip, explorer, Campus Life, gallery | Both at moderate size |
| `robotics.jpg` | 600×400 | Students and teacher with robotics kits | Explorer, gallery | Small frames only |
| `robotics-ai.jpg` | 600×400 | The Innovation & Design Lab building | Explorer, Campus Life, gallery | Small frames only |
| `archery.jpg` | 600×400 | Students watching an archer aim | Home campus strip, explorer, Campus Life, gallery | Small frames only |
| `archery-2.jpg` | 600×400 | Archery practice | Campus Life hero, explorer, gallery | Small frames only |
| `boxing.jpg` | 600×400 | Coach training a student | Home campus strip, explorer, Campus Life, gallery | Small frames only |
| `boxing-2.jpg` | 600×400 | Boxing training | Explorer, gallery | Small frames only |
| `physical-training.jpg` | 600×400 | Students exercising on the grounds | Home campus strip, explorer, closing sections, gallery | Small frames only |
| `swimming.jpg` | 600×400 | Students in the school pool | Home campus strip (cropped copy), explorer, gallery | Small frames only |
| `farming.jpg` | 600×400 | Students working the farm soil | Home campus strip, explorer, gallery | Small frames only |
| `seeding.jpg` | 600×400 | Student planting on the farm | Home philosophy, explorer, Campus Life, gallery | Small frames only |
| `little-girl.jpg` | 450×480 | Young student at her work | Reserve (not currently placed) | Small frames only |
| `student-photo1.jpg` | 620×456 | Two young students with craft work | Reserve (not currently placed) | Small frames only |

## Logos and marks

| File | Use |
| --- | --- |
| `logo-emblem.svg`, `logo-emblem-light.svg` | School emblem, header (light and dark versions) |
| `logo-wordmark-dark.svg`, `logo-wordmark-light.svg` | School wordmark, header |
| `logo-stacked-light.svg` | Footer |
| `favicon-32.png`, `icon-192.png`, `apple-touch-icon.png` | Browser and home-screen icons |
| `og-image.jpg` | Link preview image |
| `ib-in-candidacy.png` | IB "In Candidacy" logo beside the candidacy statement in the footer (served as `ib-in-candidacy-240.webp` / `-120.webp`, lossless) |
| `ib-pyp-candidacy.png`, `ib-pyp-candidacy-rev.png` | IB PYP candidacy logo, for light and dark backgrounds (Why IB, Academics); served as 640px lossless WebP copies (`-640.webp`) |

The IB logos are used unmodified and only beside the official candidacy wording.

## What the school still needs to supply

These would noticeably lift the site; none of them exists on the current website.

1. **High-resolution originals.** Sixteen of the photographs are only 600 px wide. They are used in
   small frames so they stay sharp, but they cannot fill a screen. Camera originals (2400 px or wider)
   of the same shots would allow full-screen imagery throughout.
2. **Campus video** (a 15–30 second drone or walk-through clip) for the homepage hero and the explorer.
3. **A campus plan or site map.** The explorer places a hotspot only where a place is recognisable in
   the aerial photograph (the school building and the grounds). With a plan, every space can be pinned:
   set `pin` in `frontend/src/data/facilities.ts` or `pin_x` / `pin_y` in the CMS.
4. **Photographs of the hostels, the dining area and the swimming pool as a place.** The hostels entry
   currently shows a campus view and says so.
5. **Leadership names, roles and portraits**, if the school wants a leadership section (the current site
   describes a leadership approach but names no one).
6. **Official social media links**, if any exist (the current site lists none).
7. **Fee schedule and admission dates** when the school is ready to publish them.

## December 2026 update (Launch Handbook, Parts A, B and C)

New photographs from the 3 and 4 December 2026 shoots, cropped and exported with
`frontend/scripts/export_photos.py` (WebP, sRGB, metadata stripped). Alt text is in `frontend/src/data/images.ts`.

| Key | Source file | Used on |
| --- | --- | --- |
| `entrance-path` | HERO-1 (barrier and fence cropped out) | Home opening scene; social sharing image `og-image.jpg` |
| `main-building` | HERO-2 (platform clutter cropped out) | About hero |
| `sunrise-fields` | HERO-3 (pylon cropped out) | Careers hero |
| `front-evening` | CAMPUS_front-evening-light | Campus hero, gallery |
| `golden-hour` | CAMPUS_golden-hour_cropped | Campus closing band, Book a Visit |
| `pt-formation` | PT_students-in-formation 0066 (wing cropped out) | Home Physical Training card, gallery |
| `gallery-walk` | 20261203_155425 | Home journey "Discover", Admissions primary card |
| `newspapers-group` | 20261203_160103 (advert cropped out) | Home journey "Explore", Why the IB |
| `newspaper-cutting` | 20261203_160411 (adult cropped out) | Home journey "Lead", Why the IB |
| `learning-station` | 20261203_155910 (magazine cropped out) | Home Smart Classrooms card |
| `boy-reading` | 20261203_161225 | Home Primary Years card |
| `worksheets-group` | 20261203_155322 | Why the IB hero |
| `classroom-lesson` | 20261203_155855 (magazine cropped out) | Campus Classrooms tile and explorer |
| `media-unit` | 20261203_155708 | Campus explorer, gallery |

Removed from the site: `classroom.png` and `classroom-3.png` (computer-generated), `little-girl` and
`student-photo1` (pre-primary children), and the aerial and exterior photographs that showed bare ground,
sheds or building materials: `drone-campus`, `drone-pool`, `aerial-plan`, `aerial-fields`,
`aerial-front-lawn`, `campus-wide`, `building-sky`. The rows above that mention them are historical.
