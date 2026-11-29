/** Photographs from the school: the official site plus the January 2026 campus and drone shoot. */
export type GalleryCategory = "campus" | "aerial" | "learning" | "sport" | "innovation" | "farm";
export type GalleryItem = { full: string; thumb: string; category: GalleryCategory; caption: string; alt: string; width: number; height: number };

export const galleryCategories: { id: GalleryCategory; label: string }[] = [
  { id: "campus", label: "Campus" },
  { id: "aerial", label: "From the Air" },
  { id: "learning", label: "Learning" },
  { id: "sport", label: "Sport" },
  { id: "innovation", label: "Innovation" },
  { id: "farm", label: "Farm" },
];

export const gallery: GalleryItem[] = [
  {
    "full": "/images/opt/drone-campus-2000.webp",
    "thumb": "/images/opt/drone-campus-800.webp",
    "category": "aerial",
    "caption": "The campus from the air",
    "alt": "Drone view of the AAEMS building, its lawns and playing fields",
    "width": 2000,
    "height": 1500
  },
  {
    "full": "/images/opt/hero-aerial-1500.webp",
    "thumb": "/images/opt/hero-aerial-800.webp",
    "category": "aerial",
    "caption": "The campus, seen from above",
    "alt": "Aerial view of the AAEMS campus and its lawns",
    "width": 1500,
    "height": 765
  },
  {
    "full": "/images/opt/aerial-building-2400.webp",
    "thumb": "/images/opt/aerial-building-800.webp",
    "category": "aerial",
    "caption": "The school from the air",
    "alt": "Aerial view of the AAEMS building, its lawn and flag-lined paths",
    "width": 2400,
    "height": 1350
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
    "full": "/images/opt/aerial-signboard-1600.webp",
    "thumb": "/images/opt/aerial-signboard-800.webp",
    "category": "aerial",
    "caption": "The main entrance from the air",
    "alt": "Aerial view of the main entrance, with the school's name above the porch",
    "width": 1600,
    "height": 900
  },
  {
    "full": "/images/opt/garden-gate-1600.webp",
    "thumb": "/images/opt/garden-gate-800.webp",
    "category": "campus",
    "caption": "Through the garden gates",
    "alt": "White garden gates opening onto a stone path and lawn",
    "width": 1600,
    "height": 1067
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
    "full": "/images/opt/aerial-front-lawn-1600.webp",
    "thumb": "/images/opt/aerial-front-lawn-800.webp",
    "category": "aerial",
    "caption": "The front lawn and approach",
    "alt": "Aerial view of the school, its front lawn and the playing fields beside it",
    "width": 1600,
    "height": 900
  },
  {
    "full": "/images/opt/drone-grounds-1600.webp",
    "thumb": "/images/opt/drone-grounds-800.webp",
    "category": "aerial",
    "caption": "The playing fields",
    "alt": "Drone view of the lawn, tree-lined walk and playing fields",
    "width": 1600,
    "height": 1200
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
    "full": "/images/opt/aerial-wing-lawn-1600.webp",
    "thumb": "/images/opt/aerial-wing-lawn-800.webp",
    "category": "aerial",
    "caption": "The fenced lawn",
    "alt": "Aerial view of a school wing and its fenced lawn",
    "width": 1600,
    "height": 900
  },
  {
    "full": "/images/opt/campus-courtyard-1600.webp",
    "thumb": "/images/opt/campus-courtyard-800.webp",
    "category": "campus",
    "caption": "Gardens between the wings",
    "alt": "The school wings and gardens, seen from an upper floor",
    "width": 1600,
    "height": 1067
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
    "full": "/images/opt/aerial-plan-1600.webp",
    "thumb": "/images/opt/aerial-plan-800.webp",
    "category": "aerial",
    "caption": "The campus from directly above",
    "alt": "Top-down drone view of the school buildings, lawns and grounds",
    "width": 1600,
    "height": 900
  },
  {
    "full": "/images/opt/facade-sunlit-1600.webp",
    "thumb": "/images/opt/facade-sunlit-800.webp",
    "category": "campus",
    "caption": "Morning at the main building",
    "alt": "The front of the main school building on a sunny morning",
    "width": 1600,
    "height": 1067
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
    "full": "/images/opt/aerial-fields-1600.webp",
    "thumb": "/images/opt/aerial-fields-800.webp",
    "category": "aerial",
    "caption": "A school among the fields",
    "alt": "Aerial view of the school building with farmland around it",
    "width": 1600,
    "height": 900
  },
  {
    "full": "/images/opt/pool-entrance-1600.webp",
    "thumb": "/images/opt/pool-entrance-800.webp",
    "category": "sport",
    "caption": "The swimming pool",
    "alt": "The entrance to the school swimming pool",
    "width": 1600,
    "height": 1204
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
    "full": "/images/opt/aerial-facade-1600.webp",
    "thumb": "/images/opt/aerial-facade-800.webp",
    "category": "aerial",
    "caption": "The front porch",
    "alt": "The front porch and balcony of the main building, seen from a drone",
    "width": 1600,
    "height": 900
  },
  {
    "full": "/images/opt/front-drive-1600.webp",
    "thumb": "/images/opt/front-drive-800.webp",
    "category": "campus",
    "caption": "The front drive",
    "alt": "The front drive, lined with a white picket fence and flowering trees",
    "width": 1600,
    "height": 1067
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
    "full": "/images/opt/aerial-garden-wing-1600.webp",
    "thumb": "/images/opt/aerial-garden-wing-800.webp",
    "category": "aerial",
    "caption": "Gardens beside the wings",
    "alt": "Aerial view of the school wings, lawn and fenced garden",
    "width": 1600,
    "height": 900
  },
  {
    "full": "/images/opt/cycling-1600.webp",
    "thumb": "/images/opt/cycling-800.webp",
    "category": "campus",
    "caption": "Cycling on campus",
    "alt": "A student cycling on the campus",
    "width": 1600,
    "height": 1067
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
    "full": "/images/opt/aerial-entrance-lawn-1600.webp",
    "thumb": "/images/opt/aerial-entrance-lawn-800.webp",
    "category": "aerial",
    "caption": "The garden walk",
    "alt": "Aerial view of the paved walk and lawns in front of a school wing",
    "width": 1600,
    "height": 900
  },
  {
    "full": "/images/opt/campus-lawn-1600.webp",
    "thumb": "/images/opt/campus-lawn-800.webp",
    "category": "campus",
    "caption": "The lawns",
    "alt": "A green lawn and frangipani tree in front of the school wings",
    "width": 1600,
    "height": 1067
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
    "full": "/images/opt/building-corner-1600.webp",
    "thumb": "/images/opt/building-corner-800.webp",
    "category": "campus",
    "caption": "The school's name over the door",
    "alt": "The corner of the main building with the school's nameboard",
    "width": 1600,
    "height": 1204
  },
  {
    "full": "/images/opt/flag-avenue-1600.webp",
    "thumb": "/images/opt/flag-avenue-800.webp",
    "category": "campus",
    "caption": "The flag-lined walk",
    "alt": "A walk lined with flags and young trees across the campus",
    "width": 1600,
    "height": 1204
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
    "full": "/images/opt/play-area-1200.webp",
    "thumb": "/images/opt/play-area-800.webp",
    "category": "campus",
    "caption": "The play area",
    "alt": "The play area with its climbing frame and slide",
    "width": 1200,
    "height": 903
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
    "full": "/images/opt/building-sky-1600.webp",
    "thumb": "/images/opt/building-sky-800.webp",
    "category": "campus",
    "caption": "The single-storey wing",
    "alt": "A two-storey wing of the school with its covered walkway",
    "width": 1600,
    "height": 1204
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
    "full": "/images/opt/red-flag-walk-1600.webp",
    "thumb": "/images/opt/red-flag-walk-800.webp",
    "category": "campus",
    "caption": "Flags along the walk",
    "alt": "Coloured flags along a walk lined with young trees",
    "width": 1600,
    "height": 1204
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
    "full": "/images/opt/sunny-avenue-1600.webp",
    "thumb": "/images/opt/sunny-avenue-800.webp",
    "category": "campus",
    "caption": "The long avenue",
    "alt": "A long paved avenue lined with flags and trees",
    "width": 1600,
    "height": 1067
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
    "full": "/images/opt/garden-upper-1600.webp",
    "thumb": "/images/opt/garden-upper-800.webp",
    "category": "campus",
    "caption": "The main building and garden",
    "alt": "The main building and its garden, seen from an upper floor",
    "width": 1600,
    "height": 1067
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
    "category": "aerial",
    "caption": "The campus and the fields around it",
    "alt": "Aerial view of the campus and surrounding fields",
    "width": 1536,
    "height": 531
  },
  {
    "full": "/images/opt/path-upper-1600.webp",
    "thumb": "/images/opt/path-upper-800.webp",
    "category": "campus",
    "caption": "Paths through the garden",
    "alt": "Garden paths and frangipani trees, seen from an upper floor",
    "width": 1600,
    "height": 1067
  },
  {
    "full": "/images/opt/classroom-3-500.webp",
    "thumb": "/images/opt/classroom-3-500.webp",
    "category": "learning",
    "caption": "A smart classroom",
    "alt": "An AAEMS classroom with an interactive display",
    "width": 500,
    "height": 325
  },
  {
    "full": "/images/opt/facade-wide-1600.webp",
    "thumb": "/images/opt/facade-wide-800.webp",
    "category": "campus",
    "caption": "Arriving at school",
    "alt": "The flag-lined drive leading to the main building",
    "width": 1600,
    "height": 1067
  },
  {
    "full": "/images/opt/corridor-1600.webp",
    "thumb": "/images/opt/corridor-800.webp",
    "category": "learning",
    "caption": "A classroom corridor",
    "alt": "An open corridor running past the classrooms",
    "width": 1600,
    "height": 1067
  }
];
