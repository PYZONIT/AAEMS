"""Verified content for seed_content.

Site settings, vacancies and FAQs are taken from the text of the live site. Facilities and the gallery
mirror the frontend's own data files (frontend/src/data/facilities.ts and gallery.ts). Do not add facts
that are in neither.
"""

SITE_SETTINGS = {
    "admissions_open": False,
    "admissions_notice": (
        "Admissions are closed for now. Please keep checking this page for details of admissions "
        "for the next academic year."
    ),
    "phone_primary": "96739 67712",
    "phone_secondary": "91256 72991",
    "email": "info@aaems.in",
    "address_lines": [
        "Ali Allana English Medium School",
        "Akkalkuwa, Dist. Nandurbar",
        "Maharashtra — 425415, India",
    ],
    "maps_url": "https://www.google.com/maps/search/?api=1&query=Ali+Allana+English+Medium+School+Akkalkuwa",
}

# Kept in step with frontend/src/data/facilities.ts so that switching the CMS on shows the same campus pages.
# images: (file name in frontend/public/images, alt text), in display order.
# pin: (x, y) in percent on the aerial photograph, only where the place can be recognised in it.
FACILITIES = [
    {
        "slug": "smart-classrooms",
        "name": "Smart Classrooms",
        "zone": "learn",
        "tagline": "Academic",
        "description": (
            "Our smart classrooms are equipped with either a projector and whiteboard or an interactive "
            "touch panel, so that teachers and students can explore ideas together."
        ),
        "features": [
            "A projector and whiteboard, or an interactive touch panel",
            "English medium in every grade",
            "Co-educational in all grades",
        ],
        "pin": (53, 27),
        "images": [
            ("classroom.png", "An AAEMS classroom with an interactive touch panel and whiteboard"),
            ("values-caring.jpg", "A teacher leading primary students in a session at a classroom touch panel"),
            ("classroom-3.png", "An AAEMS classroom with an interactive display"),
        ],
    },
    {
        "slug": "library-reading-room",
        "name": "Library & Reading Room",
        "zone": "learn",
        "tagline": "Learning",
        "description": (
            "A place for quiet reading and independent study — and for building the habit of reading "
            "for its own sake."
        ),
        "features": [
            "Quiet reading and independent study",
            "Building the habit of reading for its own sake",
        ],
        "pin": None,
        "images": [
            ("library-reading-room.jpg", "Students choosing books in the school library"),
            ("primary-years.jpg", "A primary student reading at a table"),
            ("boy-reading-book.jpg", "A student reading a picture book"),
        ],
    },
    {
        "slug": "robotics-lab",
        "name": "Robotics Lab",
        "zone": "make",
        "tagline": "STEM & Innovation",
        "description": (
            "In our robotics lab, students design, build, and test — learning to think like engineers by "
            "making things that work, and fixing them when they do not."
        ),
        "features": [
            "A space where students design, build, test, and try again",
            "Learning technology by using it",
        ],
        "pin": None,
        "images": [
            ("robotics-ai.jpg", "The Innovation & Design Lab building"),
            ("activity-robotics.jpg", "Students building a robotics project together"),
            ("robotics.jpg", "Students and a teacher working with robotics kits"),
        ],
    },
    {
        "slug": "sports-grounds",
        "name": "Sports Grounds",
        "zone": "move",
        "tagline": "Sports That Build Character",
        "description": (
            "We believe that sport teaches lessons no textbook can — about perseverance, teamwork, grace "
            "in defeat, and the discipline that excellence requires. Our archery classes and boxing club "
            "are new additions this year."
        ),
        "features": [
            "Archery — precision, patience, and focus",
            "Boxing club — strength through discipline",
            "Team sports and physical education on open grounds",
            "Regular physical training",
        ],
        "pin": (62, 70),
        "images": [
            ("opt/drone-grounds-1600.webp", "Drone view of the school lawn, tree-lined walk and playing fields"),
            ("archery.jpg", "Students watching an archer aim at a target"),
            ("boxing.jpg", "A coach training a student at the boxing club"),
            ("physical-training.jpg", "Students at physical training on the school grounds"),
            ("archery-2.jpg", "Students practising archery"),
            ("boxing-2.jpg", "Boxing training on campus"),
        ],
    },
    {
        "slug": "swimming-pool",
        "name": "Swimming Pool",
        "zone": "move",
        "tagline": "In the Pool",
        "description": (
            "Swimming in the school pool — part of sport at AAEMS, alongside archery, boxing and physical "
            "education on the open grounds."
        ),
        "features": ["Swimming in the school pool"],
        "pin": None,
        "images": [
            ("swimming.jpg", "Students in the school swimming pool"),
            ("opt/pool-entrance-1600.webp", "The entrance to the school swimming pool"),
            ("opt/drone-pool-1600.webp", "Drone view of the swimming pool building beside the school"),
        ],
    },
    {
        "slug": "organic-farm",
        "name": "Organic Farm",
        "zone": "grow",
        "tagline": "Grounded in the Earth",
        "description": (
            "Our small organic farm began during this year's summer camp. Students sow, tend, and harvest "
            "— and come to understand where food comes from. This hands-on relationship with the land "
            "teaches patience and responsibility in ways a classroom cannot."
        ),
        "features": [
            "Sowing, tending, and harvesting by students",
            "Grown organically, on campus",
        ],
        "pin": None,
        "images": [
            ("farming.jpg", "Students working the soil on the school farm"),
            ("seeding.jpg", "A student planting on the school farm"),
        ],
    },
    {
        "slug": "hostels",
        "name": "Hostels",
        "zone": "live",
        "tagline": "Wellbeing & Residential Life",
        "description": (
            "We take the wellbeing of our students seriously. Regular physical training, structured "
            "routines, and pastoral care help every student feel supported, seen, and capable — in school "
            "and in the hostels."
        ),
        "features": [
            "Separate hostels for boys and girls, Std 6–10",
            "Pastoral care for day scholars and boarders",
            "A Qur'an period for hostel students",
        ],
        "pin": None,
        # A view across the campus; the school has not supplied photographs of the hostels themselves.
        "images": [
            ("opt/campus-courtyard-1600.webp", "The school wings and gardens, seen from an upper floor"),
            ("opt/campus-lawn-1600.webp", "A green lawn and frangipani tree in front of the school wings"),
            ("hero-1.jpg", "The school lawns and tree-lined walk, seen from an upper floor"),
        ],
    },
]

# (file name, category, caption, alt) — same photographs and order as frontend/src/data/gallery.ts.
# Paths are relative to frontend/public/images; "opt/…" are the resized WebP copies (no larger original kept).
GALLERY = [
    ('opt/drone-campus-2000.webp', 'aerial', 'The campus from the air', 'Drone view of the AAEMS building, its lawns and playing fields'),
    ('hero-aerial.jpg', 'aerial', 'The campus, seen from above', 'Aerial view of the AAEMS campus and its lawns'),
    ('opt/aerial-building-2400.webp', 'aerial', 'The school from the air', 'Aerial view of the AAEMS building, its lawn and flag-lined paths'),
    ('primary-years.jpg', 'learning', 'Reading together in the primary years', 'A primary student reading at a table'),
    ('opt/aerial-signboard-1600.webp', 'aerial', 'The main entrance from the air', "Aerial view of the main entrance, with the school's name above the porch"),
    ('opt/garden-gate-1600.webp', 'campus', 'Through the garden gates', 'White garden gates opening onto a stone path and lawn'),
    ('archery.jpg', 'sport', 'Archery on the grounds', 'Students watching an archer aim at a target'),
    ('opt/aerial-front-lawn-1600.webp', 'aerial', 'The front lawn and approach', 'Aerial view of the school, its front lawn and the playing fields beside it'),
    ('opt/drone-grounds-1600.webp', 'aerial', 'The playing fields', 'Drone view of the lawn, tree-lined walk and playing fields'),
    ('activity-robotics.jpg', 'innovation', 'Building a robotics project', 'Students building a robotics project together'),
    ('opt/aerial-wing-lawn-1600.webp', 'aerial', 'The fenced lawn', 'Aerial view of a school wing and its fenced lawn'),
    ('opt/campus-courtyard-1600.webp', 'campus', 'Gardens between the wings', 'The school wings and gardens, seen from an upper floor'),
    ('hero-entrance.jpg', 'campus', 'The school entrance', 'The entrance of Ali Allana English Medium School'),
    ('opt/aerial-plan-1600.webp', 'aerial', 'The campus from directly above', 'Top-down drone view of the school buildings, lawns and grounds'),
    ('opt/facade-sunlit-1600.webp', 'campus', 'Morning at the main building', 'The front of the main school building on a sunny morning'),
    ('seeding.jpg', 'farm', 'Sowing on the school farm', 'A student planting on the school farm'),
    ('opt/aerial-fields-1600.webp', 'aerial', 'A school among the fields', 'Aerial view of the school building with farmland around it'),
    ('opt/pool-entrance-1600.webp', 'sport', 'The swimming pool', 'The entrance to the school swimming pool'),
    ('library-reading-room.jpg', 'learning', 'The library and reading room', 'Students choosing books in the school library'),
    ('opt/aerial-facade-1600.webp', 'aerial', 'The front porch', 'The front porch and balcony of the main building, seen from a drone'),
    ('opt/front-drive-1600.webp', 'campus', 'The front drive', 'The front drive, lined with a white picket fence and flowering trees'),
    ('boxing.jpg', 'sport', 'Boxing club', 'Boxing training with a coach'),
    ('opt/aerial-garden-wing-1600.webp', 'aerial', 'Gardens beside the wings', 'Aerial view of the school wings, lawn and fenced garden'),
    ('opt/cycling-1600.webp', 'campus', 'Cycling on campus', 'A student cycling on the campus'),
    ('hero-3.jpg', 'campus', 'The tree-lined walk', 'A tree-lined walk beside the school lawn'),
    ('opt/aerial-entrance-lawn-1600.webp', 'aerial', 'The garden walk', 'Aerial view of the paved walk and lawns in front of a school wing'),
    ('opt/campus-lawn-1600.webp', 'campus', 'The lawns', 'A green lawn and frangipani tree in front of the school wings'),
    ('robotics-ai.jpg', 'innovation', 'The Innovation & Design Lab', 'The Innovation and Design Lab building'),
    ('opt/building-corner-1600.webp', 'campus', "The school's name over the door", "The corner of the main building with the school's nameboard"),
    ('opt/flag-avenue-1600.webp', 'campus', 'The flag-lined walk', 'A walk lined with flags and young trees across the campus'),
    ('values-caring.jpg', 'learning', 'A primary session on caring', 'A teacher leading primary students in a session on caring'),
    ('opt/play-area-1200.webp', 'campus', 'The play area', 'The play area with its climbing frame and slide'),
    ('swimming.jpg', 'sport', 'Swimming in the school pool', 'Students in the school swimming pool'),
    ('farming.jpg', 'farm', 'Preparing the beds on the organic farm', 'Students working the soil on the school farm'),
    ('ali-allana.jpg', 'campus', 'The main building', 'The main school building with flags along the approach'),
    ('opt/building-sky-1600.webp', 'campus', 'The single-storey wing', 'A two-storey wing of the school with its covered walkway'),
    ('group-study.jpg', 'learning', 'Studying together', 'Students studying together in a circle'),
    ('physical-training.jpg', 'sport', 'Physical training', 'Students exercising on the school grounds'),
    ('opt/red-flag-walk-1600.webp', 'campus', 'Flags along the walk', 'Coloured flags along a walk lined with young trees'),
    ('robotics.jpg', 'innovation', 'In the robotics lab', 'Students and a teacher working with robotics kits'),
    ('archery-2.jpg', 'sport', 'Archery practice', 'Students practising archery'),
    ('opt/sunny-avenue-1600.webp', 'campus', 'The long avenue', 'A long paved avenue lined with flags and trees'),
    ('sports.jpg', 'campus', 'The school grounds', 'The school grounds and tree-lined path'),
    ('boy-reading-book.jpg', 'learning', 'A love of books', 'A student reading a picture book'),
    ('opt/garden-upper-1600.webp', 'campus', 'The main building and garden', 'The main building and its garden, seen from an upper floor'),
    ('boxing-2.jpg', 'sport', 'Boxing training', 'Boxing training on campus'),
    ('campus-wide.jpg', 'aerial', 'The campus and the fields around it', 'Aerial view of the campus and surrounding fields'),
    ('opt/path-upper-1600.webp', 'campus', 'Paths through the garden', 'Garden paths and frangipani trees, seen from an upper floor'),
    ('classroom-3.png', 'learning', 'A smart classroom', 'An AAEMS classroom with an interactive display'),
    ('opt/facade-wide-1600.webp', 'campus', 'Arriving at school', 'The flag-lined drive leading to the main building'),
    ('opt/corridor-1600.webp', 'learning', 'A classroom corridor', 'An open corridor running past the classrooms'),
]

# (title, section, posts) — the "Open Roles" table on the careers page, in page order.
VACANCIES = [
    ("PYP homeroom teacher", "primary", 5),
    ("PSPE teacher (personal, social and physical education)", "primary", 1),
    ("Arts teacher", "primary", 1),
    ("Teacher librarian", "primary", 1),
    ("Head of Department, English", "secondary", 1),
    ("English teacher", "secondary", 1),
    ("Humanities teacher", "secondary", 1),
    ("Mathematics teacher and Head of Department", "secondary", 1),
    ("Computer Science teacher", "secondary", 1),
    ("Teacher librarian", "secondary", 1),
    ("IT administrator (servers, network, security)", "operations", 1),
    ("HR officer", "operations", 1),
    ("Accountant", "operations", 1),
]

# (page, question, answer), in page order.
FAQS = [
    (
        "admissions",
        "Is AAEMS an IB World School?",
        "Not yet. AAEMS is a Candidate School* for the IB Primary Years Programme and is pursuing "
        "authorization as an IB World School. During candidacy, the PYP is not being offered under "
        "authorized status: it is being implemented in our primary grades (1–5) only on a trial basis, as "
        "a candidate school. Candidate status gives no guarantee that authorization will be granted. Our "
        "secondary grades (6–10) follow the Maharashtra State Board.",
    ),
    (
        "admissions",
        "What is the medium of instruction?",
        "English is the medium of instruction at AAEMS. Hindi and Marathi are also taught, and Urdu is "
        "offered as an optional additional language.",
    ),
    (
        "admissions",
        "Is AAEMS a boarding school?",
        "AAEMS has both day scholars and boarders. Boarding is available for Std 6–10, with separate "
        "hostels for boys and girls, structured daily routines, and pastoral care. Students in Grades 1–5 "
        "attend as day scholars.",
    ),
    (
        "admissions",
        "What documents are required at admission?",
        "At admission, please bring: the student's birth certificate, previous report card, transfer "
        "certificate, the student's Aadhaar card, the parents' Aadhaar cards, address proof, and four "
        "photographs.",
    ),
    (
        "admissions",
        "Is the school co-educational?",
        "Yes. AAEMS is co-educational in all grades, and every student is treated with equal dignity and "
        "given equal opportunity to thrive.",
    ),
    (
        "admissions",
        "How can I arrange a campus visit?",
        "Call or email the school office and we will arrange a time. We encourage every family to visit "
        "before applying.",
    ),
    (
        "why-ib",
        "Is the IB a foreign curriculum?",
        "The framework was designed in Geneva and is used in over 160 countries, including 273 schools in "
        "India since 1976. But the PYP has no fixed content of its own: what children inquire into is "
        "decided by the school, in its own context. Our units of inquiry are about Akkalkuwa, Maharashtra "
        "and India before they are about anywhere else. The IB supplies the way of learning; the world "
        "the children learn about is their own.",
    ),
    (
        "why-ib",
        "Is it compatible with a faith-based school?",
        "Yes. The IB sets the framework for learning, not the faith of the school: it asks schools to "
        "develop principled, caring, open-minded people, and leaves the values in which they are raised "
        "to the school. Faith-based schools around the world run the PYP, and so do we — a school rooted "
        "in Islamic values that welcomes families of every faith. As this page tries to show, the IB’s "
        "aims and our tradition’s teachings on knowledge, character and the unity of mankind sit "
        "comfortably together.",
    ),
    (
        "why-ib",
        "Will my child be ready for the Grade 10 board examination?",
        "Grades 6–10 follow the Maharashtra State Board, and children sit the board examination as "
        "before. The PYP years are designed to make them stronger for it: children who have learned to "
        "read closely, reason, write clearly and manage their own learning do better in examinations, not "
        "worse. The IB’s research on PYP schools in Australia and New Zealand found higher reading and "
        "numeracy results than comparable schools.",
    ),
    (
        "why-ib",
        "Why not simply move to CBSE?",
        "CBSE is a good board, and a change of board alone would have been easier. But a board mostly "
        "changes the examination; we wanted to change how children learn in the years before "
        "examinations matter. The PYP is a framework for exactly that — for the primary years, where "
        "habits of mind are formed — and it is the one we judged most faithful to what we believe "
        "education is for.",
    ),
    (
        "why-ib",
        "Will the fees go up?",
        "Our aim is the opposite: to show that an IB education can be delivered at a fee families here "
        "can afford. Teacher training and pay are protected costs; they are met through the institution "
        "and its partners, not through fee increases. Current fee details are available from the school "
        "office.",
    ),
    (
        "why-ib",
        "What if authorization is not granted?",
        "Then the children will still have had five years of inquiry-based teaching from well-trained "
        "teachers in a school that cares about their character, and will continue into Grades 6–10 on "
        "the State Board as planned. Nothing a child gains in a PYP classroom depends on a certificate on "
        "the wall. But we are working for authorization, and we will keep you informed at every stage.",
    ),
]
