"""The main menu and the footer's link columns."""

from .fields import Elsewhere, Link, List, Page, Section, Text, Url

MENU = [
    ("About AAEMS", "/about", [
        ("Our Story", "A school of Jamia Islamia Ishaatul Uloom", "/about"),
        ("Vision & Mission", "What we believe and promise", "/about#vision"),
        ("How We Lead", "Three commitments to our students", "/about#leadership"),
    ]),
    ("Why the IB?", "/why-ib", []),
    ("Academics", "/academics", [
        ("Academics Overview", "Two stages, one school", "/academics"),
        ("Primary Years", "Grades 1–5 · IB PYP Candidate School*", "/academics#primary"),
        ("Secondary Years", "Grades 6–10 · Maharashtra State Board", "/academics#secondary"),
        ("School Calendar", "Term dates, examinations and events", "/calendar"),
    ]),
    ("Campus", "/campus", [
        ("Explore the Campus", "Walk through our spaces, one by one", "/campus"),
        ("Campus Life", "Archery, robotics, swimming, farming", "/campus-life"),
        ("Boarding & Hostel", "Std 6–10 · Boys & girls", "/campus-life#boarding"),
        ("Gallery", "Life at AAEMS in photographs", "/campus-life#gallery"),
    ]),
    ("Admissions", "/admissions", [
        ("Admissions", "Process, entry points and FAQs", "/admissions"),
        ("Fees & Boarding", "Day scholars and boarders", "/admissions#fees"),
        ("Book a Campus Visit", "See the school for yourself", "/book-a-visit"),
    ]),
    ("Careers", "/careers", []),
    ("Contact", "/contact", []),
]

FOOTER = [
    ("Quick Links", [
        ("About AAEMS", "/about"), ("Why the IB?", "/why-ib"), ("Explore the Campus", "/campus"),
        ("Campus Life", "/campus-life"), ("Careers", "/careers"), ("Contact Us", "/contact"),
    ]),
    ("Academics", [
        ("Academics Overview", "/academics"), ("Primary Years (Grades 1–5)", "/academics#primary"),
        ("Secondary Years (Grades 6–10)", "/academics#secondary"), ("School Calendar", "/calendar"),
    ]),
    ("Admissions", [
        ("Admissions", "/admissions"), ("Fees & Boarding", "/admissions#fees"),
        ("Boarding & Hostel", "/campus-life#boarding"), ("Book a Campus Visit", "/book-a-visit"),
    ]),
]

GOES_TO = "A page on this site (/about) or a part of one (/about#vision). Pick from the suggestions as you type."

PAGE = Page(
    "menu",
    "Menu & footer links",
    "/",
    help="The menu at the top of every page and the link columns in the footer.",
    group="Every page",
    sections=[
        Section(
            "menu",
            "Main menu",
            help="The links across the top of every page (on phones, behind the ☰ button). An item with sub-links opens a panel; one without goes straight to its page.",
            items=List(
                "Menu items",
                {
                    "label": Text("Name in the menu", required=True, max_length=24, markup=False,
                                  help="Keep it short: the whole menu must fit on one line on a laptop."),
                    "href": Url("Goes to", required=True, help=GOES_TO),
                    "children": List(
                        "Sub-links in the panel",
                        {
                            "title": Text("Link name", required=True, max_length=40, markup=False),
                            "desc": Text("Line under the name", max_length=60, markup=False, help="A few words saying what is there."),
                            "href": Url("Goes to", required=True, help=GOES_TO),
                        },
                        max_items=6,
                        item_name="sub-link",
                        help="Leave empty for a plain link with no panel.",
                    ),
                },
                default=[
                    {"label": label, "href": href,
                     "children": [{"title": t, "desc": d, "href": h} for t, d, h in children]}
                    for label, href, children in MENU
                ],
                min_items=1,
                max_items=8,
                item_label="label",
                item_name="menu item",
            ),
            button=Link("Button beside the menu", {"label": "Book a Visit", "href": "/book-a-visit"},
                        help="The gold button at the top right (and at the foot of the menu on phones)."),
            call_label=Text("Label over the phone number (phones)", "Call the office", max_length=30, markup=False,
                            help="Shown at the foot of the menu on phones. The number is under Site-wide details."),
            email_label=Text("Label over the email (phones)", "Email", max_length=30, markup=False),
        ),
        Section(
            "footer",
            "Footer links",
            elsewhere=[
                Elsewhere("The school’s address and phone numbers beside them", page="site", field="contact.phone_1"),
            ],
            help="The columns of links at the bottom of every page.",
            columns=List(
                "Link columns",
                {
                    "title": Text("Column heading", required=True, max_length=30, markup=False),
                    "links": List(
                        "Links",
                        {
                            "label": Text("Link name", required=True, max_length=40, markup=False),
                            "href": Url("Goes to", required=True, help=GOES_TO),
                        },
                        min_items=1,
                        max_items=8,
                        item_label="label",
                        item_name="link",
                    ),
                },
                default=[{"title": t, "links": [{"label": l, "href": h} for l, h in links]} for t, links in FOOTER],
                min_items=1,
                max_items=3,
                item_name="column",
                help="Up to three columns fit beside the school's logo.",
            ),
            contact_title=Text("Heading over the address", "Get in Touch", max_length=30, markup=False),
            rights=Text("Copyright line", "All rights reserved.", max_length=80, markup=False,
                        help="Shown after “© year, school name”."),
            privacy_label=Text("Privacy link", "Privacy", max_length=30, markup=False, required=True,
                               help="The link to the privacy notice at the end of the copyright line."),
        ),
        Section(
            "phone_bar",
            "Phone bar",
            help="On phones only: the bar at the bottom of the screen with four quick actions. It appears once the visitor scrolls. "
                 "The phone number, WhatsApp and email it uses come from Site-wide details.",
            elsewhere=[Elsewhere("The phone number, WhatsApp number and email it uses", page="site", field="contact.phone_1")],
            call=Text("Call button", "Call", max_length=14, markup=False, required=True, help="Keep these short: four buttons share a phone's width."),
            visit=Text("Visit button (the main one)", "Book a Visit", max_length=16, markup=False, required=True,
                       help="Goes to the Book a Visit page."),
            whatsapp=Text("WhatsApp button", "WhatsApp", max_length=14, markup=False, required=True),
            email=Text("Email button", "Email", max_length=14, markup=False, required=True),
        ),
        Section(
            "crumbs",
            "Breadcrumb trail",
            help="The small “Home / page name” line above the headline of every page except Home. Each page’s own name in it is edited with that page, in its opening banner.",
            home=Text("First link", "Home", max_length=20, markup=False, required=True),
        ),
    ],
)
