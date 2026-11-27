/** Photographs from the school, all taken from the official site. */
export type GalleryCategory = "campus" | "learning" | "sport" | "innovation" | "farm";
export type GalleryItem = { full: string; thumb: string; category: GalleryCategory; caption: string; alt: string; width: number; height: number };

export const galleryCategories: { id: GalleryCategory; label: string }[] = [
  { id: "campus", label: "Campus" },
  { id: "learning", label: "Learning" },
  { id: "sport", label: "Sport" },
  { id: "innovation", label: "Innovation" },
  { id: "farm", label: "Farm" },
];

export const gallery: GalleryItem[] = [
  {
    "full": "/images/opt/hero-aerial-1500.webp",
    "thumb": "/images/opt/hero-aerial-800.webp",
    "category": "campus",
    "caption": "The campus, seen from above",
    "alt": "Aerial view of the AAEMS campus and its lawns",
    "width": 1500,
    "height": 765
  },
  {
    "full": "/images/opt/primary-years-900.webp",
    "thumb": "/images/opt/primary-years-600.webp",
    "category": "learning",
    "caption": "Reading together in the primary years",
    "alt": "A primary student reading at a table",
    "width": 900,
    "height": 1428
  },
  {
    "full": "/images/opt/archery-600.webp",
    "thumb": "/images/opt/archery-600.webp",
    "category": "sport",
    "caption": "Archery on the grounds",
    "alt": "Students watching an archer aim at a target",
    "width": 600,
    "height": 400
  },
  {
    "full": "/images/opt/activity-robotics-800.webp",
    "thumb": "/images/opt/activity-robotics-600.webp",
    "category": "innovation",
    "caption": "Building a robotics project",
    "alt": "Students building a robotics project together",
    "width": 800,
    "height": 600
  },
  {
    "full": "/images/opt/hero-entrance-1500.webp",
    "thumb": "/images/opt/hero-entrance-800.webp",
    "category": "campus",
    "caption": "The school entrance",
    "alt": "The entrance of Ali Allana English Medium School",
    "width": 1500,
    "height": 1000
  },
  {
    "full": "/images/opt/seeding-600.webp",
    "thumb": "/images/opt/seeding-600.webp",
    "category": "farm",
    "caption": "Sowing on the school farm",
    "alt": "A student planting on the school farm",
    "width": 600,
    "height": 400
  },
  {
    "full": "/images/opt/library-reading-room-1600.webp",
    "thumb": "/images/opt/library-reading-room-800.webp",
    "category": "learning",
    "caption": "The library and reading room",
    "alt": "Students choosing books in the school library",
    "width": 1600,
    "height": 1189
  },
  {
    "full": "/images/opt/boxing-600.webp",
    "thumb": "/images/opt/boxing-600.webp",
    "category": "sport",
    "caption": "Boxing club",
    "alt": "Boxing training with a coach",
    "width": 600,
    "height": 400
  },
  {
    "full": "/images/opt/hero-3-1600.webp",
    "thumb": "/images/opt/hero-3-800.webp",
    "category": "campus",
    "caption": "The tree-lined walk",
    "alt": "A tree-lined walk beside the school lawn",
    "width": 1600,
    "height": 750
  },
  {
    "full": "/images/opt/robotics-ai-600.webp",
    "thumb": "/images/opt/robotics-ai-600.webp",
    "category": "innovation",
    "caption": "The Innovation & Design Lab",
    "alt": "The Innovation and Design Lab building",
    "width": 600,
    "height": 400
  },
  {
    "full": "/images/opt/values-caring-1400.webp",
    "thumb": "/images/opt/values-caring-800.webp",
    "category": "learning",
    "caption": "A primary session on caring",
    "alt": "A teacher leading primary students in a session on caring",
    "width": 1400,
    "height": 1050
  },
  {
    "full": "/images/opt/swimming-crop-600.webp",
    "thumb": "/images/opt/swimming-crop-600.webp",
    "category": "sport",
    "caption": "Swimming in the school pool",
    "alt": "Students in the school swimming pool",
    "width": 600,
    "height": 308
  },
  {
    "full": "/images/opt/farming-600.webp",
    "thumb": "/images/opt/farming-600.webp",
    "category": "farm",
    "caption": "Preparing the beds on the organic farm",
    "alt": "Students working the soil on the school farm",
    "width": 600,
    "height": 400
  },
  {
    "full": "/images/opt/ali-allana-1500.webp",
    "thumb": "/images/opt/ali-allana-800.webp",
    "category": "campus",
    "caption": "The main building",
    "alt": "The main school building with flags along the approach",
    "width": 1500,
    "height": 974
  },
  {
    "full": "/images/opt/group-study-600.webp",
    "thumb": "/images/opt/group-study-600.webp",
    "category": "learning",
    "caption": "Studying together",
    "alt": "Students studying together in a circle",
    "width": 600,
    "height": 400
  },
  {
    "full": "/images/opt/physical-training-600.webp",
    "thumb": "/images/opt/physical-training-600.webp",
    "category": "sport",
    "caption": "Physical training",
    "alt": "Students exercising on the school grounds",
    "width": 600,
    "height": 400
  },
  {
    "full": "/images/opt/robotics-600.webp",
    "thumb": "/images/opt/robotics-600.webp",
    "category": "innovation",
    "caption": "In the robotics lab",
    "alt": "Students and a teacher working with robotics kits",
    "width": 600,
    "height": 400
  },
  {
    "full": "/images/opt/archery-2-600.webp",
    "thumb": "/images/opt/archery-2-600.webp",
    "category": "sport",
    "caption": "Archery practice",
    "alt": "Students practising archery",
    "width": 600,
    "height": 400
  },
  {
    "full": "/images/opt/sports-600.webp",
    "thumb": "/images/opt/sports-600.webp",
    "category": "campus",
    "caption": "The school grounds",
    "alt": "The school grounds and tree-lined path",
    "width": 600,
    "height": 400
  },
  {
    "full": "/images/opt/boy-reading-book-600.webp",
    "thumb": "/images/opt/boy-reading-book-600.webp",
    "category": "learning",
    "caption": "A love of books",
    "alt": "A student reading a picture book",
    "width": 600,
    "height": 400
  },
  {
    "full": "/images/opt/boxing-2-600.webp",
    "thumb": "/images/opt/boxing-2-600.webp",
    "category": "sport",
    "caption": "Boxing training",
    "alt": "Boxing training on campus",
    "width": 600,
    "height": 400
  },
  {
    "full": "/images/opt/campus-wide-1536.webp",
    "thumb": "/images/opt/campus-wide-800.webp",
    "category": "campus",
    "caption": "The campus and the fields around it",
    "alt": "Aerial view of the campus and surrounding fields",
    "width": 1536,
    "height": 531
  },
  {
    "full": "/images/opt/classroom-3-500.webp",
    "thumb": "/images/opt/classroom-3-500.webp",
    "category": "learning",
    "caption": "A smart classroom",
    "alt": "An AAEMS classroom with an interactive display",
    "width": 500,
    "height": 325
  }
];
