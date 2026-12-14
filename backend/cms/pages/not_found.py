"""Page not found: what a visitor sees at an address that does not exist (an old link, a typing mistake).
Defaults are the wording published on the page. The large "404" is a drawing and stays fixed.
"""

from .common import ACCENT_HELP, buttons
from .fields import List, Page, Section, Text, Url

PAGE = Page(
    "not-found",
    "Page not found",
    "/this-page-does-not-exist",
    help="Shown when someone opens an address that is not on the website, for example an old or mistyped link.",
    group="Every page",
    sections=[
        Section(
            "message",
            "The message",
            help="The large 404 with a short apology and two buttons.",
            eyebrow=Text("Small label", "Page not found", max_length=60, markup=False, help="The short line in capitals above the headline."),
            title=Text("Headline", "This Page Has *Moved On.*", max_length=70, required=True, help=ACCENT_HELP),
            lead=Text("Text", "The page you were looking for is not here. It may have been renamed when the site was rebuilt — the signpost will take you where you need to go.",
                      max_length=300, multiline=True),
            actions=buttons([("Back to the homepage", "/"), ("Contact the school", "/contact")]),
        ),
        Section(
            "signpost",
            "The signpost",
            help="The pages most visitors are looking for, as signs on a post beside the message.",
            signs=List(
                "Signs",
                {
                    "label": Text("Page name", max_length=30, markup=False, required=True),
                    "note": Text("Line under it", max_length=40, markup=False),
                    "href": Url("Goes to", required=True, help="A page on this site such as /admissions."),
                },
                default=[
                    {"label": "Admissions", "note": "How to join AAEMS", "href": "/admissions"},
                    {"label": "Academics", "note": "Primary & Secondary Years", "href": "/academics"},
                    {"label": "Why the IB?", "note": "Our PYP candidacy", "href": "/why-ib"},
                    {"label": "The Campus", "note": "Step inside", "href": "/campus"},
                    {"label": "Calendar", "note": "Term dates & holidays", "href": "/calendar"},
                    {"label": "Book a Visit", "note": "Come and see us", "href": "/book-a-visit"},
                ],
                min_items=1,
                max_items=8,
                item_label="label",
                item_name="sign",
                help="Up to eight signs.",
            ),
        ),
    ],
)
