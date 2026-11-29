import { images, imageSrc, imageSrcSet, type ImageKey } from "./images";

/**
 * Campus spaces shown in the explorer. Every space, and every sentence describing it,
 * comes from the school's own Campus Life page. The CMS serves the same shape
 * (GET /api/v1/facilities/), so editors can add spaces and photographs later.
 */
export type Zone = "learn" | "make" | "move" | "grow" | "live";

export type FacilityImage = { src: string; srcSet?: string; alt: string };

export type Facility = {
  slug: string;
  name: string;
  zone: Zone;
  tagline: string;
  description: string;
  features: string[];
  /**
   * Position on the aerial photograph, in percent. `approx` marks a position that is
   * not confirmed: the school has not supplied a campus plan, and the place cannot be
   * recognised in the photograph itself. Replace these once the school confirms them.
   */
  pin: { x: number; y: number; approx?: boolean } | null;
  images: FacilityImage[];
  /** Shown under the photograph when no photograph of the space itself exists. */
  note?: string;
};

export const zones: { id: Zone; label: string; line: string }[] = [
  { id: "learn", label: "Learn", line: "Classrooms and the library" },
  { id: "make", label: "Make", line: "Robotics and design" },
  { id: "move", label: "Move", line: "Grounds and pool" },
  { id: "grow", label: "Grow", line: "The school farm" },
  { id: "live", label: "Live", line: "Hostels, Std 6–10" },
];

const photo = (key: ImageKey, alt?: string): FacilityImage => ({
  src: imageSrc(key),
  srcSet: imageSrcSet(key),
  alt: alt ?? images[key].alt,
});

export const facilities: Facility[] = [
  {
    slug: "smart-classrooms",
    name: "Smart Classrooms",
    zone: "learn",
    tagline: "Academic",
    description:
      "Our smart classrooms are equipped with either a projector and whiteboard or an interactive touch panel, so that teachers and students can explore ideas together.",
    features: ["A projector and whiteboard, or an interactive touch panel", "English medium in every grade", "Co-educational in all grades"],
    pin: { x: 53, y: 27 },
    images: [photo("classroom"), photo("values-caring"), photo("classroom-3")],
  },
  {
    slug: "library-reading-room",
    name: "Library & Reading Room",
    zone: "learn",
    tagline: "Learning",
    description: "A place for quiet reading and independent study — and for building the habit of reading for its own sake.",
    features: ["Quiet reading and independent study", "Building the habit of reading for its own sake"],
    pin: { x: 68, y: 30, approx: true },
    images: [photo("library-reading-room"), photo("primary-years"), photo("boy-reading-book")],
  },
  {
    slug: "robotics-lab",
    name: "Robotics Lab",
    zone: "make",
    tagline: "STEM & Innovation",
    description:
      "In our robotics lab, students design, build, and test — learning to think like engineers by making things that work, and fixing them when they do not.",
    features: ["A space where students design, build, test, and try again", "Learning technology by using it"],
    pin: { x: 86, y: 37, approx: true },
    images: [photo("robotics-ai"), photo("activity-robotics"), photo("robotics")],
  },
  {
    slug: "sports-grounds",
    name: "Sports Grounds",
    zone: "move",
    tagline: "Sports That Build Character",
    description:
      "We believe that sport teaches lessons no textbook can — about perseverance, teamwork, grace in defeat, and the discipline that excellence requires. Our archery classes and boxing club are new additions this year.",
    features: ["Archery — precision, patience, and focus", "Boxing club — strength through discipline", "Team sports and physical education on open grounds", "Regular physical training"],
    pin: { x: 62, y: 70 },
    images: [photo("drone-grounds"), photo("archery"), photo("boxing"), photo("physical-training"), photo("archery-2"), photo("boxing-2")],
  },
  {
    slug: "swimming-pool",
    name: "Swimming Pool",
    zone: "move",
    tagline: "In the Pool",
    description: "Swimming in the school pool — part of sport at AAEMS, alongside archery, boxing and physical education on the open grounds.",
    features: ["Swimming in the school pool"],
    pin: { x: 82, y: 61, approx: true },
    images: [photo("swimming"), photo("pool-entrance"), photo("drone-pool")],
  },
  {
    slug: "organic-farm",
    name: "Organic Farm",
    zone: "grow",
    tagline: "Grounded in the Earth",
    description:
      "Our small organic farm began during this year's summer camp. Students sow, tend, and harvest — and come to understand where food comes from. This hands-on relationship with the land teaches patience and responsibility in ways a classroom cannot.",
    features: ["Sowing, tending, and harvesting by students", "Grown organically, on campus"],
    pin: { x: 74, y: 81, approx: true },
    images: [photo("farming"), photo("seeding")],
  },
  {
    slug: "hostels",
    name: "Hostels",
    zone: "live",
    tagline: "Wellbeing & Residential Life",
    description:
      "We take the wellbeing of our students seriously. Regular physical training, structured routines, and pastoral care help every student feel supported, seen, and capable — in school and in the hostels.",
    features: ["Separate hostels for boys and girls, Std 6–10", "Pastoral care for day scholars and boarders", "A Qur'an period for hostel students"],
    pin: { x: 93, y: 50, approx: true },
    images: [photo("campus-courtyard"), photo("campus-lawn"), photo("hero-1", "The school lawns and tree-lined walk, seen from an upper floor")],
    note: "A view across the campus. Photographs of the hostels will be added when the school supplies them.",
  },
];

/** Spaces inside the school building: the building outline lights up on the aerial photograph for these. */
export type RoomKind = "class" | "library" | "lab";
export const roomKind: Record<string, RoomKind> = { "smart-classrooms": "class", "library-reading-room": "library", "robotics-lab": "lab" };
