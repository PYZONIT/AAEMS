"""Book a Campus Visit (/book-a-visit). Defaults are the wording published on the page.

The phone numbers, email address and address shown on this page come from Site-wide details.
"""

from .common import ACCENT_HELP, cta, heading
from .fields import Elsewhere, Choice, Image, Link, List, Page, Section, Text, Url

ICONS = [
    ("phone", "Telephone"),
    ("check", "Calendar with a tick"),
    ("walk", "Person walking"),
    ("family", "Family"),
]

PAGE = Page(
    'book-a-visit',
    'Book a Campus Visit',
    '/book-a-visit',
    help='The visit page and its form.',
    seo=(
        'Book a Campus Visit',
        'Book a visit to Ali Allana English Medium School in Akkalkuwa: meet our teachers, walk the grounds and see the classrooms, library and hostels yourself.',
    ),
    sections=[
        Section(
            "hero",
            "Opening banner",
            elsewhere=[
                Elsewhere("The address on the invitation card", page="site", field="contact.address_1"),
            ],
            help="The top of the page: headline, introduction and buttons on the left; a photograph with an invitation card on the right.",
            crumb=Text("Name in the breadcrumb trail", "Book a Visit", max_length=40, markup=False, required=True, help="The last part of the small “Home / …” line above the headline."),
            eyebrow=Text("Small label", "Visit AAEMS", max_length=60, markup=False),
            title=Text("Headline", "Come and See It *for Yourself.*", max_length=70, required=True, help=ACCENT_HELP),
            lead=Text("Introduction", "The best way to understand AAEMS is to see it. Call us to arrange a visit — meet our teachers, walk the grounds, and see the school first-hand.", max_length=300, multiline=True),
            action=Link("Main button", {"label": "Request a Visit", "href": "#visit"}),
            call_label=Text("Second button: words before the phone number", "Call", max_length=30, markup=False, required=True,
                            help="The school’s first phone number (from Site-wide details) is added after these words, and the button dials it."),
            image=Image("Photograph", {"asset": "aerial-signboard", "alt": "The main school building", "position": "50% 45%"}, shape="landscape"),
            kicker=Text("Invitation card: small line", "You are invited", max_length=40, markup=False),
            card_title=Text("Invitation card: title", "A visit to Ali Allana English Medium School", max_length=80, markup=False),
            where_label=Text("Invitation card: “Where” label", "Where", max_length=20, markup=False,
                             help="The school’s address (from Site-wide details) is shown beside it."),
            when_label=Text("Invitation card: “When” label", "When", max_length=20, markup=False),
            when=Text("Invitation card: when", "By arrangement with the office", max_length=80, markup=False),
            bring_label=Text("Invitation card: “Bring” label", "Bring", max_length=20, markup=False),
            bring=Text("Invitation card: what to bring", "Your child, and your questions", max_length=80, markup=False),
            card_link=Link("Invitation card: link at the bottom", {"label": "Request a time", "href": "#visit"}),
        ),
        Section(
            "book",
            "Visits are by arrangement",
            elsewhere=[
                Elsewhere("The words and choices in the enquiry and visit form (also on the Home, Admissions and Book a Visit pages)", page="forms", field="enquiry.mode_enquiry"),
            ],
            help="The visit request form on a deep green band, with the steps of a visit beside it.",
            **heading("Before You Come", "Visits Are *by Arrangement.*", None),
            steps=List(
                "Steps",
                {
                    "title": Text("Title", max_length=50, markup=False, required=True),
                    "text": Text("Text", max_length=220, multiline=True),
                    "icon": Choice("Icon", ICONS),
                },
                default=[
                    {"title": "Call or request a visit", "icon": "phone", "text": "Please call ahead, or send the form on this page, so that we can arrange a time."},
                    {"title": "The office confirms", "icon": "check", "text": "The office will confirm a time and someone to show you around."},
                    {"title": "Come and see", "icon": "walk", "text": "Meet our teachers, walk the grounds, and see the school first-hand."},
                    {"title": "Bring your child", "icon": "family", "text": "We encourage every family to visit the campus with their child before applying."},
                ],
                min_items=2,
                max_items=6,
                item_name="step",
                help="“Step 1”, “Step 2” … are numbered automatically.",
            ),
            status=Text(
                "Note under the steps",
                "**Admissions are closed for now.** You are welcome to visit the campus and meet our teachers in the meantime.",
                max_length=300,
                multiline=True,
                help="Put **double stars** around words to show them in bold. Leave empty to hide the note.",
            ),
            step_label=Text("Word before each step number", "Step", max_length=20, markup=False, help="Reads “Step 1”, “Step 2”…"),
        ),
        Section(
            "places",
            "A few places to see",
            help="Photographs of places on campus; each opens that place in the campus explorer.",
            optional=True,
            **heading("On Campus", "A Few Places *to See.*", "Can't visit yet? Step inside these places in the campus explorer."),
            items=List(
                "Places",
                {
                    "label": Text("Name", max_length=40, markup=False, required=True),
                    "href": Url("Goes to", required=True, help="The place in the campus explorer, such as /campus#robotics-lab."),
                    "image": Image("Photograph", decorative=True, shape="portrait"),
                },
                default=[
                    {"label": "Smart Classrooms", "href": "/campus#smart-classrooms", "image": {"asset": "values-caring", "alt": "", "position": "50% 25%"}},
                    {"label": "Library & Reading Room", "href": "/campus#library-reading-room", "image": {"asset": "library-reading-room", "alt": "", "position": "50% 40%"}},
                    {"label": "Robotics Lab", "href": "/campus#robotics-lab", "image": {"asset": "activity-robotics", "alt": "", "position": "50% 50%"}},
                    {"label": "Swimming Pool", "href": "/campus#swimming-pool", "image": {"asset": "swimming", "alt": "", "position": "50% 50%"}},
                    {"label": "Organic Farm", "href": "/campus#organic-farm", "image": {"asset": "seeding", "alt": "", "position": "50% 50%"}},
                ],
                min_items=5,
                max_items=5,
                item_label="label",
                item_name="place",
                help="Always five, shown side by side in one row on a computer screen.",
            ),
        ),
        Section(
            "find",
            "Our location",
            elsewhere=[
                Elsewhere("The phone numbers, email and address (used on every page)", page="site", field="contact.phone_1"),
            ],
            help="A photograph of the school with a “Directions” link, beside the phone, email and address.",
            optional=True,
            **heading("Find Us", "Our *Location.*", "AAEMS is in Akkalkuwa, in the Nandurbar district of Maharashtra — a quiet, green setting for focused learning."),
            image=Image("Photograph", {"asset": "entrance-front", "position": "50% 40%"}, shape="landscape"),
            place_name=Text("Name on the photograph", "Ali Allana English Medium School", max_length=80, markup=False,
                            help="Shown above the address on the photograph."),
            directions=Text("Directions link words", "Directions", max_length=30, markup=False, help="Opens the school in Google Maps."),
            phone_label=Text("Phone: small line", "Phone · the quickest way to reach us", max_length=80, markup=False),
            email_label=Text("Email: small line", "Email · the office will reply as soon as it can", max_length=80, markup=False),
            address_label=Text("Address: small line", "Address · open in Google Maps", max_length=80, markup=False),
        ),
        cta(
            "Join Our Community",
            "Walk Through *Its Gates.*",
            "The best way to understand AAEMS is to walk through its gates, meet its people, and feel the energy of its campus. We welcome you.",
            [("Explore the Campus", "/campus"), ("Admissions", "/admissions")],
            image="front-drive",
        ),
    ],
)
