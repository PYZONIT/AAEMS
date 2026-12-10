/**
 * Asset manifest. Photographs come from the official site (aaems.in/images) and the school's own shoots;
 * originals live in /public/images and resized WebP copies in /public/images/opt.
 * See docs/ASSET-INVENTORY.md for subjects, sources and where each one is used.
 */
export type ImageKey = keyof typeof images;

export const images = {
  "hero-aerial": { widths: [800, 1200, 1500], w: 1500, h: 765, alt: "Aerial view of the AAEMS campus and its lawns" },
  "hero-entrance": { widths: [800, 1200, 1500], w: 1500, h: 1000, alt: "The main entrance of Ali Allana English Medium School" },
  "ali-allana": { widths: [800, 1200, 1500], w: 1500, h: 974, alt: "The main school building, its approach lined with flags" },
  "flag-walk": { widths: [800, 1200, 1600], w: 1600, h: 1406, alt: "The main school building, its walk lined with flags and frangipani trees" },
  "hero-1": { widths: [800, 1200, 1600], w: 1600, h: 750, alt: "The school lawns and tree-lined walk, seen from an upper floor" },
  "hero-2": { widths: [800, 1200, 1600], w: 1600, h: 750, alt: "The open school grounds" },
  "hero-3": { widths: [800, 1200, 1600], w: 1600, h: 750, alt: "A tree-lined walk beside the school lawn" },
  sports: { widths: [600], w: 600, h: 400, alt: "The school grounds and tree-lined path" },
  "library-reading-room": { widths: [800, 1200, 1600], w: 1600, h: 1189, alt: "Students choosing books in the school library" },
  "values-caring": { widths: [800, 1200, 1400], w: 1400, h: 1050, alt: "A teacher leading primary students in a session at a classroom touch panel" },
  "primary-years": { widths: [600, 900], w: 900, h: 1428, alt: "A primary student reading at a table" },
  "boy-reading-book": { widths: [600], w: 600, h: 400, alt: "A student reading a picture book" },
  "group-study": { widths: [600], w: 600, h: 400, alt: "Students studying together in a circle" },
  "activity-robotics": { widths: [600, 800], w: 800, h: 600, alt: "Students building a robotics project together" },
  robotics: { widths: [600], w: 600, h: 400, alt: "Students and a teacher working with robotics kits" },
  "robotics-ai": { widths: [600], w: 600, h: 400, alt: "The Innovation & Design Lab building" },
  archery: { widths: [600], w: 600, h: 400, alt: "Students watching an archer aim at a target" },
  "archery-2": { widths: [600], w: 600, h: 400, alt: "Students practising archery" },
  boxing: { widths: [600], w: 600, h: 400, alt: "A coach training a student at the boxing club" },
  "boxing-2": { widths: [600], w: 600, h: 400, alt: "Boxing training on campus" },
  "physical-training": { widths: [600], w: 600, h: 400, alt: "Students at physical training on the school grounds" },
  swimming: { widths: [600], w: 600, h: 400, alt: "Students in the school swimming pool" },
  "swimming-crop": { widths: [600], w: 600, h: 308, alt: "Students in the school swimming pool" },
  farming: { widths: [600], w: 600, h: 400, alt: "Students working the soil on the school farm" },
  seeding: { widths: [600], w: 600, h: 400, alt: "A student planting on the school farm" },
  // Campus photo & drone shoot, January 2026 (originals in "English Med. Drone shoot/")
  "aerial-building": { widths: [800, 1200, 1600, 2400], w: 2400, h: 1350, alt: "Aerial view of the AAEMS building, its lawn and flag-lined paths, with farmland beyond" },
  "drone-grounds": { widths: [800, 1200, 1600], w: 1600, h: 1200, alt: "Drone view of the school lawn, tree-lined walk and playing fields" },
  "flag-avenue": { widths: [800, 1200, 1600], w: 1600, h: 1204, alt: "A walk lined with flags and young trees across the campus" },
  "facade-sunlit": { widths: [800, 1200, 1600], w: 1600, h: 1067, alt: "The front of the main school building on a sunny morning" },
  "front-drive": { widths: [800, 1200, 1600], w: 1600, h: 1067, alt: "The front drive, lined with a white picket fence and flowering trees" },
  "garden-gate": { widths: [800, 1200, 1600], w: 1600, h: 1067, alt: "White garden gates opening onto a stone path and lawn" },
  "garden-path": { widths: [800, 1200, 1600], w: 1600, h: 1067, alt: "A stone path across the lawn to the single-storey wing" },
  "campus-courtyard": { widths: [800, 1200, 1600], w: 1600, h: 1067, alt: "The school wings and gardens, seen from an upper floor" },
  "campus-lawn": { widths: [800, 1200, 1600], w: 1600, h: 1067, alt: "A green lawn and frangipani tree in front of the school wings" },
  "pool-entrance": { widths: [800, 1200, 1600], w: 1600, h: 1204, alt: "The entrance to the school swimming pool" },
  "play-area": { widths: [800, 1200], w: 1200, h: 903, alt: "The play area with its climbing frame and slide" },
  cycling: { widths: [800, 1200, 1600], w: 1600, h: 1067, alt: "A student cycling on the campus" },
  // Second batch from the same shoot; aerial-* are frames from the 4K drone videos
  "aerial-signboard": { widths: [800, 1200, 1600], w: 1600, h: 900, alt: "Aerial view of the main entrance, with the school's name above the porch" },
  "aerial-wing-lawn": { widths: [800, 1200, 1600], w: 1600, h: 900, alt: "Aerial view of a school wing and its fenced lawn" },
  "aerial-facade": { widths: [800, 1200, 1600], w: 1600, h: 900, alt: "The front porch and balcony of the main building, seen from a drone" },
  "aerial-garden-wing": { widths: [800, 1200, 1600], w: 1600, h: 900, alt: "Aerial view of the school wings, lawn and fenced garden" },
  "aerial-entrance-lawn": { widths: [800, 1200, 1600], w: 1600, h: 900, alt: "Aerial view of the paved walk and lawns in front of a school wing" },
  "building-corner": { widths: [800, 1200, 1600], w: 1600, h: 1204, alt: "The corner of the main building with the school's nameboard" },
  "red-flag-walk": { widths: [800, 1200, 1600], w: 1600, h: 1204, alt: "Coloured flags along a walk lined with young trees" },
  "sunny-avenue": { widths: [800, 1200, 1600], w: 1600, h: 1067, alt: "A long paved avenue lined with flags and trees" },
  "garden-upper": { widths: [800, 1200, 1600], w: 1600, h: 1067, alt: "The main building and its garden, seen from an upper floor" },
  "path-upper": { widths: [800, 1200, 1600], w: 1600, h: 1067, alt: "Garden paths and frangipani trees, seen from an upper floor" },
  "facade-wide": { widths: [800, 1200, 1600], w: 1600, h: 1067, alt: "The flag-lined drive leading to the main building" },
  "corridor": { widths: [800, 1200, 1600], w: 1600, h: 1067, alt: "An open corridor running past the classrooms" },
  // Shoots of 3 and 4 December 2026 (Launch Handbook, Part B). Cropped and exported to the
  // Part C standard: WebP, sRGB, no metadata. Originals: "AAEMS Website Images (selected 7 Dec 2026)/"
  "entrance-path": { widths: [800, 1600, 2400], w: 2400, h: 1350, alt: "The flag-lined path to the main entrance of Ali Allana English Medium School" },
  "entrance-closer": { widths: [800, 1200], w: 1200, h: 1055, alt: "The flag-lined path leading to the main entrance of Ali Allana English Medium School" },
  "entrance-front": { widths: [800, 1200, 1600], w: 1600, h: 1154, alt: "The main entrance of Ali Allana English Medium School, with its flag-lined path" },
  "main-building": { widths: [800, 1600, 2400], w: 2400, h: 1349, alt: "The main building of Ali Allana English Medium School" },
  "sunrise-fields": { widths: [800, 1200, 1600], w: 1600, h: 900, alt: "Sunrise over the school and the fields around it" },
  "front-evening": { widths: [800, 1600, 2400], w: 2400, h: 1350, alt: "The front of the school in evening light, with farmland behind" },
  "golden-hour": { widths: [800, 1200, 1600], w: 1600, h: 899, alt: "The school building and its tree-lined walk in the late afternoon sun" },
  "students-path": { widths: [800, 1200, 1600], w: 1600, h: 900, alt: "Students walking in a line along the flag-lined path to the main building" },
  "sports-field": { widths: [800, 1200, 1600], w: 1600, h: 900, alt: "Drone view of the school playing field, its tree-lined road and the lawns beside it" },
  "tree-lined-path": { widths: [800, 1200, 1600], w: 1600, h: 1066, alt: "A path lined with frangipani trees, running between the school lawns towards the playing field" },
  "pt-formation": { widths: [600, 800, 1200], w: 1200, h: 675, alt: "Students exercising in formation on the school field" },
  "gallery-walk": { widths: [600, 900], w: 900, h: 1126, alt: "Primary students recording what they find during a gallery walk on media" },
  "newspapers-group": { widths: [600, 900], w: 900, h: 1142, alt: "Primary students comparing newspapers in a group" },
  "newspaper-cutting": { widths: [600, 900], w: 900, h: 1124, alt: "Primary students working together on a newspaper cutting" },
  "learning-station": { widths: [600, 800], w: 800, h: 601, alt: "Students at a learning station beside the interactive screen showing a Grade 4 unit of inquiry" },
  "boy-reading": { widths: [800, 1200], w: 1200, h: 800, alt: "A primary student reading in the learning space" },
  "worksheets-group": { widths: [600, 900, 1200], w: 1200, h: 1501, alt: "Primary students working together during an inquiry lesson" },
  "classroom-lesson": { widths: [600, 800], w: 800, h: 601, alt: "A primary classroom during a lesson" },
  "media-unit": { widths: [600, 800, 1600], w: 1600, h: 1201, alt: "Primary students reading and recording what they find during a lesson on media" },
} as const;

export function imageSrc(key: ImageKey, width?: number) {
  const { widths } = images[key];
  const w = width && (widths as readonly number[]).includes(width) ? width : widths[widths.length - 1];
  return `/images/opt/${key}-${w}.webp`;
}

export function imageSrcSet(key: ImageKey) {
  return images[key].widths.map((w) => `/images/opt/${key}-${w}.webp ${w}w`).join(", ");
}
