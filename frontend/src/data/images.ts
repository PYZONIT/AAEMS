/**
 * Asset manifest. Every photograph comes from the official site (aaems.in/images);
 * originals live in /public/images and resized WebP copies in /public/images/opt.
 * See docs/ASSET-INVENTORY.md for subjects, sources and where each one is used.
 */
export type ImageKey = keyof typeof images;

export const images = {
  "hero-aerial": { widths: [800, 1200, 1500], w: 1500, h: 765, alt: "Aerial view of the AAEMS campus and its lawns" },
  "campus-wide": { widths: [800, 1200, 1536], w: 1536, h: 531, alt: "Aerial view of the campus and the fields around it" },
  "hero-entrance": { widths: [800, 1200, 1500], w: 1500, h: 1000, alt: "The main entrance of Ali Allana English Medium School" },
  "ali-allana": { widths: [800, 1200, 1500], w: 1500, h: 974, alt: "The main school building, its approach lined with flags" },
  "hero-1": { widths: [800, 1200, 1600], w: 1600, h: 750, alt: "The school lawns and tree-lined walk, seen from an upper floor" },
  "hero-2": { widths: [800, 1200, 1600], w: 1600, h: 750, alt: "The open school grounds" },
  "hero-3": { widths: [800, 1200, 1600], w: 1600, h: 750, alt: "A tree-lined walk beside the school lawn" },
  sports: { widths: [600], w: 600, h: 400, alt: "The school grounds and tree-lined path" },
  "library-reading-room": { widths: [800, 1200, 1600], w: 1600, h: 1189, alt: "Students choosing books in the school library" },
  "values-caring": { widths: [800, 1200, 1400], w: 1400, h: 1050, alt: "A teacher leading primary students in a session at a classroom touch panel" },
  "primary-years": { widths: [600, 900], w: 900, h: 1428, alt: "A primary student reading at a table" },
  "boy-reading-book": { widths: [600], w: 600, h: 400, alt: "A student reading a picture book" },
  "group-study": { widths: [600], w: 600, h: 400, alt: "Students studying together in a circle" },
  classroom: { widths: [600], w: 600, h: 450, alt: "An AAEMS classroom with an interactive touch panel and whiteboard" },
  "classroom-3": { widths: [500], w: 500, h: 325, alt: "An AAEMS classroom with an interactive display" },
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
  "little-girl": { widths: [450], w: 450, h: 480, alt: "A young student smiling over her work" },
  "student-photo1": { widths: [620], w: 620, h: 456, alt: "Two young students holding craft work" },
} as const;

export function imageSrc(key: ImageKey, width?: number) {
  const { widths } = images[key];
  const w = width && (widths as readonly number[]).includes(width) ? width : widths[widths.length - 1];
  return `/images/opt/${key}-${w}.webp`;
}

export function imageSrcSet(key: ImageKey) {
  return images[key].widths.map((w) => `/images/opt/${key}-${w}.webp ${w}w`).join(", ");
}
