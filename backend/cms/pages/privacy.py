"""Privacy (/privacy). Defaults are the wording published on the page (Launch Handbook H1)."""

from .fields import Lines, List, Page, Paragraphs, Section, Text

LEGAL_HELP = "Check changes with the school management before publishing."

PAGE = Page(
    "privacy",
    "Privacy",
    "/privacy",
    help="The privacy notice. " + LEGAL_HELP,
    seo=(
        "Privacy",
        "How Ali Allana English Medium School, Akkalkuwa, collects, uses and keeps the details families and job applicants send through this website.",
    ),
    sections=[
        Section(
            "notice",
            "Privacy notice",
            help="The whole notice: a title, an introduction and a part for each topic. " + LEGAL_HELP,
            crumb=Text("Name in the breadcrumb trail", "Privacy", max_length=40, markup=False, required=True, help="The last part of the small “Home / …” line above the headline."),
            title=Text("Page title", "Privacy", max_length=60, markup=False, required=True),
            lead=Text(
                "Introduction",
                "Ali Allana English Medium School respects the privacy of every family, student and applicant. This page explains what we collect through this website and how we use it.",
                max_length=500,
                multiline=True,
                help="Shown in larger type under the title.",
            ),
            sections=List(
                "Parts of the notice",
                {
                    "title": Text("Heading", max_length=80, markup=False, required=True),
                    "body": Paragraphs(
                        "Text",
                        max_length=3000,
                        help="Leave an empty line between paragraphs. Links are written as [words](mailto:info@aaems.in) or [words](tel:+919673967712).",
                    ),
                    "points": Lines(
                        "Bullet points",
                        max_items=12,
                        max_length=500,
                        help="Optional: one point per line, shown as a bulleted list after the text. Put **stars** around words to show them in bold.",
                    ),
                },
                default=[
                    {
                        "title": "What we collect",
                        "body": "",
                        "points": [
                            "**Enquiries and visit requests:** the parent’s or guardian’s name, mobile number and email address, the grade sought, whether the child would be a day scholar or a boarder, a preferred date and time for a visit, and your message.",
                            "**Job applications:** your name, contact details, the role you are applying for, your note to us, your CV and any link you share to a demonstration lesson or portfolio.",
                            "**Use of the website:** this website does not use advertising cookies. If we count visits to our pages, we do so without identifying you.",
                        ],
                    },
                    {
                        "title": "Why we collect it",
                        "body": "We use your details only to answer your enquiry, arrange your visit, or consider your application. We do not sell your details, and we do not share them with anyone outside the school and the Jamia Islamia Ishaatul Uloom Trust, except where the law requires it.",
                        "points": [],
                    },
                    {
                        "title": "Who sees it",
                        "body": "Enquiries and visit requests go to the school office. Job applications go to the school’s recruitment team. Our website and email are run on services provided by trusted third-party companies, which store this information on our behalf.",
                        "points": [],
                    },
                    {
                        "title": "How long we keep it",
                        "body": "We keep enquiries and job applications for one year after our last contact with you, and then delete them. If your child joins the school, or you join our staff, your details become part of the school’s records.",
                        "points": [],
                    },
                    {
                        "title": "Children",
                        "body": "We ask only parents and guardians to send us information about a child. Photographs of students on this website are published with the consent of their parents. If you would like a photograph of your child removed, tell the school office and we will remove it.",
                        "points": [],
                    },
                    {
                        "title": "Maps and calendar",
                        "body": "Our Contact and Calendar pages show a Google map and a Google calendar. Google may collect information when you use them, under its own privacy policy.",
                        "points": [],
                    },
                    {
                        "title": "Your choices",
                        "body": "You may ask us at any time what details we hold about you, ask us to correct them, or ask us to delete them. Write to [info@aaems.in](mailto:info@aaems.in) or call [96739 67712](tel:+919673967712).",
                        "points": [],
                    },
                    {
                        "title": "Changes",
                        "body": "If we change this page, we will show the new date here. Last updated: 8 December 2026.",
                        "points": [],
                    },
                ],
                min_items=1,
                max_items=20,
                item_name="part",
                help="Change the “Last updated” date in the last part whenever the notice changes. " + LEGAL_HELP,
            ),
        ),
    ],
)
