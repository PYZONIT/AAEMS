"""Academics (/academics). Defaults are the wording published on the page."""

from .common import ACCENT_HELP, buttons, cta, heading  # noqa: F401
from .fields import Elsewhere, Choice, Image, Lines, Link, List, Page, Paragraphs, Section, Text, Toggle, Url  # noqa: F401

# The line drawings an editor can choose for a card (drawn in frontend/src/app/academics/page.tsx)
ICONS = [
    ("question", "Question mark"),
    ("web", "Connected dots"),
    ("bulb", "Light bulb"),
    ("hand", "Rising arrow"),
    ("people", "Two people"),
    ("clock", "Clock"),
    ("palette", "Paint palette"),
    ("gear", "Gear"),
    ("grid", "Four squares"),
    ("leaf", "Leaf"),
    ("spark", "Sparkle"),
    ("link", "Chain link"),
    ("heart", "Heart"),
    ("book", "Open book"),
    ("exam", "Exam paper"),
    ("home", "House"),
    ("ball", "Ball"),
    ("chat", "Speech bubbles"),
    ("coed", "Boy and girl"),
]

TONES = [
    ("mint", "Mint green"),
    ("sand", "Sand"),
    ("lilac", "Lilac"),
    ("sky", "Sky blue"),
    ("peach", "Peach"),
    ("teal", "Teal"),
]

AST_HELP = "Type [*] where the IB candidacy asterisk should appear."


def _points(label, default, help=""):
    """Short lines, each with a small icon, shown as tiles in two columns."""
    return List(
        label,
        {
            "text": Text("Text", max_length=120, required=True),
            "icon": Choice("Icon", ICONS, default="book"),
        },
        default=[{"text": t, "icon": i} for t, i in default],
        min_items=2,
        max_items=6,
        item_label="text",
        item_name="point",
        help=help or "Shown as tiles, two to a row.",
    )


PAGE = Page(
    'academics',
    'Academics',
    '/academics',
    help='The two stages: Primary Years and Secondary Years.',
    seo=(
        'Academics',
        'Academics at AAEMS, Akkalkuwa: Grades 1 to 5 are in candidacy for the IB Primary Years Programme, and Grades 6 to 10 follow the Maharashtra State Board.',
    ),
    sections=[
        Section(
            "hero",
            "Opening banner",
            help="The top of the page: headline, introduction, two links to the stages, and three overlapping photographs on the right.",
            crumb=Text("Name in the breadcrumb trail", "Academics", max_length=40, markup=False, required=True, help="The last part of the small “Home / …” line above the headline."),
            eyebrow=Text("Small label", "Academics at AAEMS", max_length=60, markup=False, help="The short line in capitals above the headline."),
            title=Text("Headline", "Learning with *Understanding.*", max_length=70, required=True, help=ACCENT_HELP),
            lead=Text("Introduction", "Inquiry in the primary years, the Maharashtra State Board in the secondary years — and character throughout.", max_length=300, multiline=True),
            primary_name=Text("First link: name", "Primary Years", max_length=40, markup=False, required=True,
                              help="The first of the two links under the introduction, which jumps to The Primary Years."),
            primary_detail=Text("First link: detail", "Grades 1–5 · IB PYP Candidate School[*]", max_length=80, markup=False, help=AST_HELP),
            secondary_name=Text("Second link: name", "Secondary Years", max_length=40, markup=False, required=True,
                                help="The second link, which jumps to The Secondary Years."),
            secondary_detail=Text("Second link: detail", "Grades 6–10 · Maharashtra State Board", max_length=80, markup=False, help=AST_HELP),
            cards=List(
                "Photographs",
                {
                    "label": Text("Word on the photograph", max_length=20, markup=False, required=True),
                    "image": Image("Photograph", decorative=True, shape="portrait"),
                },
                default=[
                    {"label": "Read", "image": {"asset": "primary-years", "alt": "", "position": "50% 30%"}},
                    {"label": "Build", "image": {"asset": "activity-robotics", "alt": "", "position": "50% 40%"}},
                    {"label": "Inquire", "image": {"asset": "values-caring", "alt": "", "position": "50% 25%"}},
                ],
                min_items=3,
                max_items=3,
                item_label="label",
                item_name="photograph",
                help="Three photographs fanned out like cards, each with one word. The last one sits on top.",
            ),
        ),
        Section(
            "overview",
            "Two stages, one school",
            elsewhere=[
                Elsewhere("The Grades 1–10 diagram (also on the Home page)", page="site", field="grades.primary"),
            ],
            anchor="overview",
            help="The introduction above the Grades 1–10 diagram.",
            **heading(
                "Academics at AAEMS",
                "Two Stages, *One School.*",
                "AAEMS teaches Grades 1 to 10 in English. Our primary grades (1–5) are in candidacy for the IB Primary Years Programme. Our secondary grades (6–10) follow the Maharashtra State Board. Across both, we teach for understanding and for character — not only for examinations.",
                lead_max=500,
            ),
        ),
        Section(
            "primary",
            "The Primary Years",
            anchor="primary",
            help="On a deep green background: the Primary Years text, the IB logo, a photograph, and the four steps of “How the PYP works”.",
            eyebrow=Text("Small label", "Grades 1–5 · IB PYP Candidate School[*]", max_length=80, help="The short line in capitals above the headline. " + AST_HELP),
            title=Text("Headline", "The Primary *Years*", max_length=90, required=True, help=ACCENT_HELP),
            grades=Text("Grades", "Grades 1 – 5", max_length=40, markup=False, help="Under the headline, before the dot."),
            ages=Text("Ages", "Ages 6 – 10", max_length=40, markup=False, help="Under the headline, after the dot."),
            lead=Text(
                "Introduction",
                "Ali Allana English Medium School is a Candidate School[*] for the IB Primary Years Programme (PYP). The PYP is a transdisciplinary framework that nurtures the whole child.",
                max_length=400,
                multiline=True,
                help=AST_HELP,
            ),
            body=Paragraphs(
                "Text",
                "During candidacy, the PYP is not being offered under authorized status but only on a trial basis, as a candidate school. Our primary teachers are planning together and building our programme of inquiry, so that students learn how to question, how to connect ideas, and how to act on what they learn.",
                max_length=1500,
                help="Shown under the introduction, above the IB logo. Leave an empty line between paragraphs.",
            ),
            button=Link("Button", {"label": "Admissions", "href": "/admissions"}, required=False, help="Under the IB logo. Leave both empty to hide it."),
            image=Image("Photograph", {"asset": "primary-years", "alt": "Primary years students reading and working together at a table", "position": "50% 30%"}, shape="portrait"),
            steps_label=Text("Steps: label", "How the PYP works", max_length=60, markup=False, help="The small label above the four steps."),
            steps=List(
                "Steps",
                {
                    "title": Text("Title", max_length=40, markup=False, required=True),
                    "text": Text("Text", max_length=220, multiline=True),
                    "icon": Choice("Icon", ICONS, default="question"),
                },
                default=[
                    {"title": "Inquiry-Led", "icon": "question", "text": "Students construct meaning through structured, guided, and open inquiry — not passive absorption."},
                    {"title": "Transdisciplinary", "icon": "web", "text": "Six themes connect learning to real-world issues that reach across subject boundaries."},
                    {"title": "Concept-Driven", "icon": "bulb", "text": "Big concepts such as form, function, causation, and responsibility anchor learning at every age."},
                    {"title": "Action", "icon": "hand", "text": "Learning is meant to lead somewhere — to thoughtful, responsible action in school and at home."},
                ],
                min_items=4,
                max_items=4,
                item_name="step",
                help="Four steps in a row, each leading into the next.",
            ),
            loop=Text("Line after the steps", "Action raises new questions — and the inquiry begins again.", max_length=160),
        ),
        Section(
            "themes",
            "Six transdisciplinary themes",
            anchor="themes",
            optional=True,
            help="Six coloured cards, one for each IB theme, each with a question a child might ask.",
            **heading(
                "The PYP Framework",
                "Six Transdisciplinary *Themes.*",
                "The PYP organises learning around six transdisciplinary themes — significant and relevant to every student's life.",
            ),
            hint=Text("Swipe hint", "Swipe through the six themes", max_length=60, markup=False, help="Shown on phones only, above the cards."),
            ask_label=Text("Question label", "A child might ask", max_length=40, markup=False, help="The small line above each card's question."),
            items=List(
                "Themes",
                {
                    "title": Text("Title", max_length=50, markup=False, required=True),
                    "text": Text("Text", max_length=220, multiline=True),
                    "ask": Text("A child might ask", max_length=120, markup=False, help="An example question, without quotation marks (they are added for you)."),
                    "icon": Choice("Icon", ICONS, default="people"),
                    "tone": Choice("Card colour", TONES),
                },
                default=[
                    {"title": "Who We Are", "icon": "people", "tone": "mint", "ask": "What makes a good friend?", "text": "An inquiry into human nature — beliefs, values, health, relationships, and what it means to live in communities."},
                    {"title": "Where We Are in Place and Time", "icon": "clock", "tone": "sand", "ask": "How did my grandparents live when they were my age?", "text": "Exploring history, personal histories, migration, journeys, and our connections to the world across time."},
                    {"title": "How We Express Ourselves", "icon": "palette", "tone": "lilac", "ask": "How can a story make people feel something?", "text": "Discovering how ideas, beliefs, and creativity are expressed and valued across cultures and disciplines."},
                    {"title": "How the World Works", "icon": "gear", "tone": "sky", "ask": "Where does the rain come from?", "text": "Natural and human-made systems — how they function, their impacts, and how we interact with them."},
                    {"title": "How We Organise Ourselves", "icon": "grid", "tone": "peach", "ask": "How does food get from the farm to our plate?", "text": "Human-made systems and communities — organisations, social decision-making, and economic activity."},
                    {"title": "Sharing the Planet", "icon": "leaf", "tone": "teal", "ask": "How can we use less water at school?", "text": "Rights and responsibilities in the struggle to share finite resources — communities, relationships, and opportunity."},
                ],
                min_items=6,
                max_items=6,
                item_name="theme",
                help="The IB's six themes, so there are always six.",
            ),
        ),
        Section(
            "teach",
            "How we teach",
            anchor="how-we-teach",
            optional=True,
            help="A photograph beside cards describing our teaching approach, on a sage-green background.",
            **heading(
                "Our Teaching Approach",
                "How *We Teach.*",
                "We are moving our teaching beyond rote memorisation and towards real understanding. This is a journey — one we have begun in our primary grades and are extending, step by step, across the school.",
            ),
            image=Image("Photograph", {"asset": "group-study", "alt": "Students reading and inquiring in a thoughtful learning environment"}, shape="portrait"),
            cards=List(
                "Cards",
                {
                    "title": Text("Title", max_length=40, markup=False, required=True),
                    "text": Text("Text", max_length=260, multiline=True),
                    "icon": Choice("Icon", ICONS, default="spark"),
                },
                default=[
                    {"title": "Wonder-Led Inquiry", "icon": "spark", "text": "A unit of inquiry begins not with a textbook but with a provocation — a photograph, a question, a real-world problem — designed to spark genuine curiosity."},
                    {"title": "Collaborative Construction", "icon": "people", "text": "Students learn alongside and from each other. Collaborative tasks, group inquiry, and peer reflection are part of how lessons are planned."},
                    {"title": "Concept-Anchored Learning", "icon": "link", "text": "Rather than isolated facts, we anchor learning to powerful, transferable concepts — so students can make meaning across disciplines and apply learning in new contexts."},
                    {"title": "Values-Integrated", "icon": "heart", "text": "Character education is not a separate class at AAEMS — it runs through every subject, every project, every conversation between teacher and student."},
                ],
                min_items=2,
                max_items=6,
                item_name="card",
                help="Shown two to a row, so an even number looks best.",
            ),
        ),
        Section(
            "secondary",
            "The Secondary Years",
            anchor="secondary",
            help="A photograph with a badge, beside a short introduction and four points.",
            **heading(
                "Grades 6–10",
                "The Secondary *Years.*",
                "From Grade 6, students follow the Maharashtra State Board curriculum, leading to the Std 10 board examination.",
            ),
            image=Image("Photograph", {"asset": "robotics", "position": "50% 40%"}, shape="landscape"),
            badge_title=Text("Badge on the photograph: first line", "Grades 6 – 10", max_length=40, markup=False),
            badge_text=Text("Badge on the photograph: second line", "Ages 11 – 16 · Maharashtra State Board", max_length=80, markup=False),
            text=Text(
                "Text beside the photograph",
                "Our secondary school builds the knowledge and study habits students need for the board examination — and the character to use that knowledge well.",
                max_length=400,
                multiline=True,
            ),
            points=_points(
                "Points",
                [
                    ("Maharashtra State Board curriculum, taught in English", "book"),
                    ("Preparation for the Std 10 board examination", "exam"),
                    ("Day scholars and boarders learn together", "home"),
                    ("Sports clubs and co-curricular activities alongside academics", "ball"),
                ],
            ),
        ),
        Section(
            "languages",
            "Languages & character",
            anchor="languages",
            optional=True,
            help="The dark green panel at the end of The Secondary Years, about the whole school.",
            eyebrow=Text("Small label", "Across the School · Grades 1 – 10", max_length=60, markup=False, help="The short line in capitals above the headline."),
            title=Text("Headline", "Languages *& Character*", max_length=90, required=True, help=ACCENT_HELP),
            text=Text(
                "Introduction",
                "English is the medium of instruction throughout. Character is not a separate subject — it runs through lessons, routines, and the way adults and children treat one another.",
                max_length=400,
                multiline=True,
            ),
            points=_points(
                "Points",
                [
                    ("English medium in every grade", "chat"),
                    ("Hindi and Marathi are taught; Urdu is offered as an optional additional language", "book"),
                    ("Co-educational in all grades", "coed"),
                    ("Hostels for boys and girls from Std 6", "home"),
                ],
            ),
        ),
        Section(
            "profile",
            "The IB learner profile",
            anchor="learner-profile",
            optional=True,
            help="On a deep green background: the ten IB learner profile attributes and a verse from the Qur’an.",
            elsewhere=[Elsewhere("The ten attributes and what each one means (also on the Home page)", page="home", field="profile.attributes")],
            **heading(
                "The IB Learner Profile",
                "The IB *Learner Profile.*",
                "The IB learner profile represents ten attributes valued by IB World Schools. As a Candidate School[*] for the PYP, we are working with these attributes in our primary grades. IB learners strive to be:",
            ),
            quote=Text("Verse", "“…and made you peoples and tribes that you may know one another.”", max_length=200, markup=False,
                       help="Shown under the attributes. Leave empty to hide it."),
            quote_source=Text("Verse source", "The Qur’an, 49:13", max_length=100, markup=False),
        ),
        cta(
            "Admissions",
            "Come and See *Learning in Action.*",
            "The best way to understand how we teach is to visit. Meet our teachers, see a classroom, and ask us anything.",
            [("Admissions", "/admissions"), ("Ask a Question", "/contact")],
            image="library-reading-room",
            position="45% 50%",
        ),
    ],
)
