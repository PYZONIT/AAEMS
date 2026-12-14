"""Contact Us (/contact). Defaults are the wording published on the page.

Phone numbers, WhatsApp, email, office hours, the address and the map link are site-wide details (site.py),
never repeated here.
"""

from .common import ACCENT_HELP, cta, heading
from .fields import Elsewhere, Choice, Image, Lines, Link, List, Page, Section, Text

ICONS = [
    ("admissions", "Graduation cap"),
    ("fees", "Banknote"),
    ("visit", "Map pin"),
    ("boarding", "House"),
    ("calendar", "Calendar"),
    ("careers", "Briefcase"),
]


PAGE = Page(
    "contact",
    "Contact Us",
    "/contact",
    help="How to reach the school. Phone numbers and email are edited under Site-wide details.",
    seo=(
        "Contact Us",
        "Contact Ali Allana English Medium School in Akkalkuwa, Nandurbar district, Maharashtra: phone, WhatsApp, email, office hours and how to reach the school.",
    ),
    sections=[
        Section(
            "hero",
            "Opening banner",
            elsewhere=[
                Elsewhere("The phone numbers, WhatsApp, email, office hours and address (used on every page)", page="site", field="contact.phone_1"),
            ],
            help="The top of the page: headline, introduction, and three panels to call, email or visit.",
            crumb=Text("Name in the breadcrumb trail", "Contact", max_length=40, markup=False, required=True, help="The last part of the small “Home / …” line above the headline."),
            eyebrow=Text("Small label", "Contact Us", max_length=60, markup=False),
            title=Text("Headline", "We'd Love to *Hear from You.*", max_length=70, required=True, help=ACCENT_HELP),
            lead=Text("Introduction", "Whether you have a question, want to arrange a visit, or are ready to apply — the school office is here to help. The quickest way to reach us is by phone.", max_length=400, multiline=True),
            call_label=Text("Call panel: heading", "Call the office", max_length=40, markup=False),
            call_badge=Text("Call panel: tag beside the heading", "Quickest", max_length=20, markup=False),
            whatsapp_button=Text("Call panel: WhatsApp button", "Chat on WhatsApp", max_length=40, markup=False),
            email_label=Text("Email panel: heading", "Email", max_length=40, markup=False),
            email_note=Text("Email panel: note", "The office will reply as soon as it can.", max_length=120, markup=False),
            visit_label=Text("Visit panel: heading", "Visit", max_length=40, markup=False),
            directions_link=Text("Visit panel: map link", "Directions", max_length=40, markup=False, help="Opens the school in Google Maps."),
            copy_label=Text("Copy button", "Copy", max_length=20, markup=False, help="Beside the phone numbers and the email address; copies them for the visitor."),
            copied_label=Text("Copy button, once copied", "Copied", max_length=20, markup=False),
        ),
        Section(
            "topics",
            "What can we help with?",
            help="Cards that point visitors to the page that answers their question.",
            optional=True,
            **heading("Before You Write", "What Can We *Help With?*", "Many answers are already on this site. Pick a topic — or send us a message below."),
            items=List(
                "Topics",
                {
                    "title": Text("Title", max_length=40, markup=False, required=True),
                    "text": Text("Text", max_length=200, multiline=True, markup=False),
                    "link": Link(
                        "Link",
                        required=False,
                        help="Leave both boxes empty to show “Call” and the office phone number, linking to the phone.",
                    ),
                    "icon": Choice("Icon", ICONS),
                },
                default=[
                    {"title": "Admissions", "icon": "admissions", "text": "The process, entrance examination and the documents to bring.", "link": {"label": "See Admissions", "href": "/admissions"}},
                    {"title": "Fees", "icon": "fees", "text": "Fee details for the coming academic year are available from the school office.", "link": {"label": "", "href": ""}},
                    {"title": "Visiting the School", "icon": "visit", "text": "Please call ahead so that we can arrange a time and someone to show you around.", "link": {"label": "Book a Campus Visit", "href": "/book-a-visit"}},
                    {"title": "Boarding & Hostel", "icon": "boarding", "text": "Boarding for Std 6–10, with separate hostels for boys and girls.", "link": {"label": "Boarding & Hostel", "href": "/campus-life#boarding"}},
                    {"title": "Term Dates & Holidays", "icon": "calendar", "text": "Term dates, examinations, holidays and PTMs for the year.", "link": {"label": "School Calendar", "href": "/calendar"}},
                    {"title": "Working Here", "icon": "careers", "text": "Open roles for teachers and staff, and how to apply.", "link": {"label": "Careers", "href": "/careers"}},
                ],
                min_items=3,
                max_items=9,
                item_name="topic",
                help="Cards sit three to a row on larger screens, so a multiple of three fits best.",
            ),
            call_word=Text("Word before the phone number", "Call", max_length=20, markup=False, help="On a card with no link of its own, which then offers “Call” and the office phone number."),
        ),
        Section(
            "message",
            "Send a message",
            elsewhere=[
                Elsewhere("The words in the message form", page="forms", field="contact.title"),
            ],
            anchor="message",
            help="The message form on a deep green background, with a photograph beside it.",
            **heading("Send a Message", "Write to *the Office.*", "Have a question about enrolment, curriculum, or boarding? Write to the school office and we will reply as soon as we can."),
            image=Image("Photograph", {"asset": "garden-path", "position": "55% 50%"}, shape="landscape"),
        ),
        Section(
            "location",
            "Our location",
            elsewhere=[
                Elsewhere("The address and the Google Maps link", page="site", field="contact.address_1"),
            ],
            anchor="location",
            help="The map, and directions for reaching the school.",
            optional=True,
            **heading("Find Us", "Our *Location.*", "AAEMS is in Akkalkuwa, in the Nandurbar district of Maharashtra — a quiet, green setting for focused learning."),
            map_button=Text("Button on the map", "Open in Google Maps", max_length=40, markup=False),
            reach_title=Text("Directions: heading", "How to reach us", max_length=60, markup=False),
            reach_intro=Text("Directions: introduction", "The school is in Akkalkuwa, in Nandurbar district of Maharashtra, close to the Gujarat border.", max_length=300, multiline=True),
            reach_ways=Lines(
                "Directions: ways to travel",
                [
                    "**By road from Gujarat:** Akkalkuwa is about 120 km from Ankleshwar, a drive of about two hours.",
                    "**By train:** the nearest railway station is Nandurbar, on the Surat-Bhusawal line. From there the school is about 55 km, roughly an hour and a half by taxi or bus.",
                    "**By bus:** State transport buses of Maharashtra and Gujarat stop at Akkalkuwa bus stand, with services from Nandurbar and Surat.",
                    "**By air:** the nearest airport is Surat, about three hours by road.",
                ],
                max_items=8,
                max_length=300,
                help="One way per line. Put **stars** around the opening words to show them in bold.",
            ),
            reach_note=Text(
                "Directions: closing note",
                "Please call the school office before you set out, so that someone is ready to receive you: {phone}.",
                max_length=300,
                multiline=True,
                help="Type {phone} where the office phone number should appear as a link.",
            ),
        ),
        cta(
            "Ready to Begin?",
            "Take the First Step *Toward AAEMS.*",
            "Every great journey begins with a single step. Whether you're exploring or ready to apply — we're here for you.",
            [("Admissions", "/admissions"), ("Learn About AAEMS", "/about")],
            image="entrance-closer",
            position="50% 40%",
            optional=True,
        ),
    ],
)
