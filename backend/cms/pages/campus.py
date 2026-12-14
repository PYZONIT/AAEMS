"""Explore the Campus (/campus). Defaults are the wording published on the page."""

from .common import ACCENT_HELP, buttons, cta, heading
from .fields import Elsewhere, Image, Link, List, Page, Section, Text, Url


def photo(asset, position="50% 50%"):
    """A library photograph as a list item stores it."""
    return {"asset": asset, "alt": "", "position": position}


PAGE = Page(
    'campus',
    'Explore the Campus',
    '/campus',
    help='The campus explorer. Each space is edited under Facilities.',
    seo=(
        'Explore the Campus',
        'Explore the AAEMS campus in Akkalkuwa: classrooms, the library and reading room, the robotics lab, sports grounds, the pool, the farm and the hostels.',
    ),
    sections=[
        Section(
            "hero",
            "Opening banner",
            help="The top of the page: headline, introduction and buttons, a wide photograph of the school, and a strip of six places to visit below it.",
            crumb=Text("Name in the breadcrumb trail", "Campus", max_length=40, markup=False, required=True, help="The last part of the small “Home / …” line above the headline."),
            eyebrow=Text("Small label", "The Campus", max_length=60, markup=False),
            title=Text("Headline", "A Campus *That Inspires.*", max_length=70, required=True, help=ACCENT_HELP),
            lead=Text("Introduction", "A green campus in Akkalkuwa — where classrooms open into nature, and learning continues well beyond the classroom.", max_length=300, multiline=True),
            actions=buttons([("Start exploring", "#explorer"), ("Campus Life", "/campus-life")]),
            image=Image("Wide photograph", {"asset": "front-evening", "position": "50% 90%"}, shape="wide",
                        help="The large photograph across the banner."),
            pin_title=Text("Photograph label: name", "Ali Allana English Medium School", max_length=80, markup=False,
                           help="The white label with a pulsing gold dot, in the corner of the photograph."),
            pin_text=Text("Photograph label: place", "Akkalkuwa · Dist. Nandurbar · Maharashtra", max_length=80, markup=False),
            places=List(
                "Places to visit",
                {
                    "label": Text("Name", max_length=24, markup=False, required=True),
                    "href": Url("Opens", required=True,
                                help="The space this card opens in the explorer: # followed by the space's web address name under Facilities, e.g. #library-reading-room."),
                    "image": Image("Photograph", decorative=True, shape="landscape"),
                },
                default=[
                    {"label": "Classrooms", "href": "#smart-classrooms", "image": photo("classroom-lesson")},
                    {"label": "Library", "href": "#library-reading-room", "image": photo("library-reading-room", "50% 40%")},
                    {"label": "Robotics Lab", "href": "#robotics-lab", "image": photo("activity-robotics")},
                    {"label": "Grounds", "href": "#sports-grounds", "image": photo("sports-field")},
                    {"label": "Pool", "href": "#swimming-pool", "image": photo("pool-entrance")},
                    {"label": "Farm", "href": "#organic-farm", "image": photo("farming")},
                ],
                min_items=6,
                max_items=6,
                item_label="label",
                item_name="place",
                help="The six small photo cards along the bottom of the banner. The row is designed for exactly six.",
            ),
        ),
        Section(
            "explorer",
            "Campus explorer",
            elsewhere=[
                Elsewhere("The spaces themselves: names, descriptions, photographs and their pins on the map", collection="facility"),
            ],
            anchor="explorer",
            help="The interactive tour on the aerial photograph of the campus.",
            eyebrow=Text("Small label", "Campus Explorer", max_length=60, markup=False, help="The short line in capitals above the headline."),
            aerial=Image(
                "Aerial photograph under the map", {"asset": "hero-aerial", "position": "50% 50%"}, shape="wide",
                help="Replace it only with an aerial photograph taken from the same spot and angle: the highlighted areas of the campus "
                     "are drawn on this view, and each space's pin is placed on it. After replacing it, open the campus page and check the pins; "
                     "move any that are off under Facilities, in each one’s “Place on the campus map” (Pin across and Pin down, in percent).",
            ),
            title=Text("Headline", "Step Inside *the Campus.*", max_length=90, required=True, help=ACCENT_HELP),
            lead=Text("Introduction", "Seven places where learning happens at AAEMS — in the classroom, and well beyond it. Choose one to step inside.", max_length=300, multiline=True,
                      help="If you add or remove a space under Facilities, update the number here."),
            zone_learn=Text("Group 1: name", "Learn", max_length=20, markup=False, required=True,
                            help="The spaces are listed in five groups beside the photograph. The group a space belongs to is chosen under Facilities."),
            zone_learn_line=Text("Group 1: line", "Classrooms and the library", max_length=60, markup=False),
            zone_make=Text("Group 2: name", "Make", max_length=20, markup=False, required=True),
            zone_make_line=Text("Group 2: line", "Robotics and design", max_length=60, markup=False),
            zone_move=Text("Group 3: name", "Move", max_length=20, markup=False, required=True),
            zone_move_line=Text("Group 3: line", "Grounds and pool", max_length=60, markup=False),
            zone_grow=Text("Group 4: name", "Grow", max_length=20, markup=False, required=True),
            zone_grow_line=Text("Group 4: line", "The school farm", max_length=60, markup=False),
            zone_live=Text("Group 5: name", "Live", max_length=20, markup=False, required=True),
            zone_live_line=Text("Group 5: line", "Hostels, Std 6–10", max_length=60, markup=False),
            lens_hint=Text("Hint on the photograph", "Click to step inside", max_length=40, markup=False,
                           help="Shown under a space's name when a visitor points at it on the photograph."),
            back_label=Text("“Back” button", "Campus overview", max_length=30, markup=False, required=True,
                            help="Inside a space: the button that returns to the whole campus."),
            next_label=Text("“Next” label", "Next space", max_length=30, markup=False,
                            help="Inside a space: the small line above the name of the next space."),
        ),
        Section(
            "living",
            "Our living campus",
            optional=True,
            help="A mosaic of four photographs (Learn, Make, Move, Grow), a green tile about the hostels, and four short facts.",
            **heading("Our Living Campus", "Not a Container for Learning — *Part of It.*",
                      "The AAEMS campus is not a container for learning — it is part of the learning itself. Open grounds, a swimming pool, a robotics lab, and a small organic farm give students room to move, make, and explore."),
            tiles=List(
                "Photo tiles",
                {
                    "title": Text("Word", max_length=20, markup=False, required=True),
                    "text": Text("Line", max_length=90, markup=False),
                    "image": Image("Photograph", decorative=True, shape="landscape"),
                },
                default=[
                    {"title": "Learn", "text": "Smart classrooms and a library built for reading", "image": photo("library-reading-room", "50% 40%")},
                    {"title": "Make", "text": "A robotics lab where students design, build and test", "image": photo("robotics")},
                    {"title": "Move", "text": "Open grounds and the school's own pool", "image": photo("swimming")},
                    {"title": "Grow", "text": "A small organic farm, tended by students", "image": photo("seeding", "58% 50%")},
                ],
                min_items=4,
                max_items=4,
                item_name="tile",
                help="The mosaic is designed for exactly four photographs: the first is the tall one on the left.",
            ),
            live_title=Text("Green tile: word", "Live", max_length=20, markup=False),
            live_text=Text("Green tile: text", "Separate hostels for boys and girls, Std 6–10, with structured routines and pastoral care.", max_length=160, multiline=True),
            live_link=Link("Green tile: link", {"label": "Boarding & Hostel", "href": "/campus-life#boarding"}, required=False),
            facts=List(
                "Facts",
                {"title": Text("In bold", max_length=30, markup=False, required=True), "text": Text("Detail", max_length=60, markup=False)},
                default=[
                    {"title": "Grades 1–10", "text": "on one campus"},
                    {"title": "Co-educational", "text": "in all grades"},
                    {"title": "Hostels", "text": "for boys and girls, Std 6–10"},
                    {"title": "English medium", "text": "in every grade"},
                ],
                min_items=4,
                max_items=4,
                item_name="fact",
                help="The row of four small cards under the mosaic.",
            ),
            more=Link("Link at the end", {"label": "Life on campus", "href": "/campus-life"}, required=False),
        ),
        Section(
            "care",
            "Care and safety",
            anchor="care",
            optional=True,
            help="Numbered points on a sage-green band about safety, the hostels, health, faith and travel.",
            **heading("Care and Safety", "Care and *Safety.*", "Parents trust us with their children. These are the arrangements that honour that trust."),
            items=List(
                "Points",
                {"title": Text("Title", max_length=60, markup=False, required=True), "text": Text("Text", max_length=600, multiline=True)},
                default=[
                    {"title": "Keeping children safe", "text": "The campus is under CCTV surveillance."},
                    {"title": "Life in the hostels", "text": "Boarding is for students of Std 6 to 10. Boys and girls live in separate hostels, each with its own in-charge, under the school’s Head of Pastoral Care. Hostel life follows a structured daily routine of study, prayer, play and rest. The hostels close for the Diwali and summer breaks, when all boarders go home; staying over the Eid-ul-Fitr break is optional."},
                    {"title": "Health", "text": "A hospital run by Jamia Islamia Ishaatul Uloom is close to the campus."},
                    {"title": "Faith and character", "text": "The school day and hostel life make room for prayer. Hostel students have a daily Qur’an period. Pastoral care is offered to day scholars and boarders alike."},
                    {"title": "Travel to school", "text": "The school does not run school buses; parents arrange their child’s travel to and from school. The school does not provide airport or railway station pick-up for boarders."},
                ],
                min_items=1,
                max_items=8,
                item_name="point",
            ),
        ),
        cta(
            "Come and See Us",
            "Experience the Campus *for Yourself.*",
            "A campus visit will tell you more than any brochure can. Walk our grounds, meet our students, and feel what AAEMS is all about.",
            [("Book a Campus Tour", "/book-a-visit"), ("Admissions", "/admissions")],
            image="tree-lined-path",
            position="58% 50%",
        ),
    ],
)
