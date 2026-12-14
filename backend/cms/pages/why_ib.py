"""Why the IB? (/why-ib). Defaults are the wording published on the page.

The questions and answers near the end are not here: they are the FAQ collection (admin → FAQs, page "Why the IB?").
"""

from .common import ACCENT_HELP, buttons, heading
from .fields import Elsewhere, Choice, Image, Lines, List, Page, Paragraphs, Section, Text, Url

IB_REQUIRED = "Wording required by the IB — change only if the IB asks you to."
PARAGRAPH_HELP = "Leave an empty line between paragraphs."

ICONS = [
    ("globe", "Globe"),
    ("inquiry", "Magnifying glass"),
    ("character", "Scales"),
]

STATES = [
    ("done", "Completed"),
    ("now", "Where we are now"),
    ("next", "Still to come"),
]


def menu_label(default):
    return Text("Name in the “On this page” menu", default, max_length=30, markup=False, required=True,
                help="The short name for this part in the bar of links under the opening banner.")


PAGE = Page(
    'why-ib',
    'Why the IB?',
    '/why-ib',
    help='Why the school chose the IB Primary Years Programme.',
    seo=(
        'Why the IB?',
        'Why Ali Allana English Medium School in Akkalkuwa chose to become a Candidate School for the IB Primary Years Programme, and what it means for your child.',
    ),
    sections=[
        Section(
            "hero",
            "Opening banner",
            elsewhere=[
                Elsewhere("The candidacy line beside the small IB logo (also on the Home and About pages)", page="site", field="candidacy.title"),
            ],
            help="The top of the page: headline, introduction, buttons and a photograph on the right.",
            crumb=Text("Name in the breadcrumb trail", "Why the IB?", max_length=40, markup=False, required=True, help="The last part of the small “Home / …” line above the headline."),
            eyebrow=Text("Small label", "Primary Years Programme · Grades 1–5", max_length=60, markup=False),
            title=Text("Headline", "Why *the IB?*", max_length=70, required=True, help=ACCENT_HELP),
            lead=Text("Introduction", "Why a school in the tribal belt of Nandurbar chose the Primary Years Programme — and what it means for your child.", max_length=300, multiline=True),
            actions=buttons([("The Questions Parents Ask", "#questions"), ("Book a Campus Visit", "/book-a-visit")]),
            image=Image("Photograph", {"asset": "worksheets-group", "position": "50% 35%"}, shape="portrait"),
            caption=Text("Photograph caption", "Students learning together", max_length=80, markup=False),
            chapters_label=Text("Label of the chapter bar", "On this page", max_length=30, markup=False, help="The bar of the page’s chapters that stays under the menu as visitors scroll."),
        ),
        Section(
            "fair",
            "A fair question",
            anchor="a-fair-question",
            help="The first part under the banner: why a school like ours would choose the IB.",
            menu_label=menu_label("A Fair Question"),
            eyebrow=Text("Small label", "A Fair Question", max_length=60, markup=False, help="The short line in capitals above the headline."),
            title=Text("Headline", "Why Would a School Like Ours *Choose This?*", max_length=90, required=True, help=ACCENT_HELP),
            lead=Text(
                "Opening statement",
                "We are a State Board school in Akkalkuwa. Most of our families pay about a thousand rupees a month. Most of our teachers had never heard of the International Baccalaureate two years ago. And we have chosen to take our primary years through the most demanding primary curriculum in the world.",
                max_length=600, multiline=True, help="The large text under the headline.",
            ),
            body=Paragraphs(
                "Text",
                "People ask us why, and they are right to. The honest answer is not that the IB is prestigious, though it is. It is that when we looked carefully at what we wanted for our children — minds that ask, character that holds, and a sense of belonging to the whole human family — we found that the IB had written it down more clearly than any other curriculum we could find. This page explains that answer properly.",
                max_length=1500, help=PARAGRAPH_HELP,
            ),
            callout=Text(
                "Candidacy statement",
                "Ali Allana English Medium School is a Candidate School[*] for the Primary Years Programme (PYP), Grades 1–5. We do not offer the Middle Years Programme or the Diploma Programme; Grades 6–10 follow the Maharashtra State Board.",
                max_length=400, multiline=True, help="The boxed note under the text. " + IB_REQUIRED,
            ),
        ),
        Section(
            "what",
            "What the IB is",
            anchor="what-the-ib-is",
            optional=True,
            help="A short explanation of the IB, with the IB mission statement on the right.",
            menu_label=menu_label("In Brief"),
            **heading("In Brief", "What *the IB Is.*", "A non-profit educational foundation, started in Geneva in 1968, whose programmes are now taught in schools across the world."),
            body=Paragraphs(
                "Text",
                "The International Baccalaureate (IB) is not a textbook or a syllabus. It is a framework for how children learn: through inquiry rather than dictation, around big ideas rather than isolated facts, with a clear picture of the kind of person the school is trying to help a child become. That picture is the IB learner profile — ten attributes, from inquirer and thinker to caring, principled and open-minded.\n\n"
                "In the Primary Years Programme, a Grade 2 class does not simply cover \"water\" in the science chapter. It spends weeks inquiring into how water shapes the lives of people — including their own town — asking questions, investigating, and taking some action with what they learn. Reading, writing and mathematics are taught rigorously, but inside that inquiry, so that children understand why they are learning them.",
                max_length=2000, help=PARAGRAPH_HELP,
            ),
            mission=Text(
                "IB mission statement",
                "“The International Baccalaureate aims to develop inquiring, knowledgeable and caring young people who help to create a better and more peaceful world through intercultural understanding and respect.”",
                max_length=400, multiline=True, markup=False, help="The quotation on the right. " + IB_REQUIRED,
            ),
            mission_source=Text("Under the mission statement", "IB mission statement", max_length=80, markup=False),
        ),
        Section(
            "figures",
            "The IB in figures",
            optional=True,
            help="Four large numbers on a dark green band, each linking to the IB page it comes from, with a note about the source.",
            items=List(
                "Figures",
                {
                    "value": Text("Number", max_length=12, markup=False, required=True,
                                  help="A plain whole number such as 1968 counts up as the visitor scrolls to it."),
                    "label": Text("Words under the number", max_length=100, markup=False, required=True),
                    "href": Url("Source link", required=True, help="The IB web page the figure is copied from."),
                },
                default=[
                    {"value": "1968", "label": "founded, Geneva", "href": "https://www.ibo.org/about-the-ib/facts-and-figures/"},
                    {"value": "6,200+", "label": "schools in over 160 countries", "href": "https://www.ibo.org/about-the-ib/facts-and-figures/"},
                    {"value": "273", "label": "IB World Schools in India; 181 offer the PYP", "href": "https://www.ibo.org/country/IN/"},
                    {"value": "1983", "label": "Association of Indian Universities first recognised the IB Diploma", "href": "https://www.ibo.org/country/IN/"},
                ],
                min_items=4,
                max_items=4,
                item_label="value",
                item_name="figure",
                help="Always four, to fill the band’s four columns. When you update a figure, also update the date checked in the note below.",
            ),
            note=Text(
                "Note under the figures",
                "Source: [ibo.org](https://www.ibo.org/about-the-ib/facts-and-figures/), checked May 2026. The university recognition applies to the IB Diploma Programme, which AAEMS does not offer; it is noted here only to show the standing of the organisation whose primary programme we have adopted.",
                max_length=500, multiline=True,
            ),
        ),
        Section(
            "fits",
            "Why it fits what we believe",
            anchor="why-it-fits",
            optional=True,
            help="Pairs of cards: what the IB says beside what our tradition says, then a closing sentence.",
            menu_label=menu_label("Why It Fits"),
            **heading(
                "The Heart of It",
                "Why It Fits What We *Already Believe.*",
                "The IB names ten attributes of a learner. Our tradition named them first. When we read the IB’s aims beside the sources that shape this school, we did not find a foreign idea we would have to adapt to — we found our own convictions, stated in a language the world shares.",
                lead_max=500,
            ),
            ib_label=Text("Label on the IB cards", "The IB says", max_length=40, markup=False),
            ours_label=Text("Label on the tradition cards", "Our tradition says", max_length=40, markup=False),
            pairs=List(
                "Pairs",
                {
                    "title": Text("Theme", max_length=40, markup=False, required=True),
                    "icon": Choice("Icon", ICONS),
                    "ib": Text("What the IB says", max_length=500, multiline=True),
                    "quote": Text("Quotation from our tradition", max_length=400, multiline=True, markup=False),
                    "source": Text("Source of the quotation", max_length=150, markup=False),
                },
                default=[
                    {
                        "title": "International-mindedness",
                        "icon": "globe",
                        "ib": "The IB asks schools to develop “internationally minded people who, recognising their common humanity and shared guardianship of the planet, help to create a better and more peaceful world.” It wants children to understand that other people, with their differences, can also be right.",
                        "quote": "“O mankind, We created you from a male and a female and made you peoples and tribes so that you may come to know one another. Truly the most noble of you in the sight of God is the most righteous of you.”",
                        "source": "The Qur’an, 49:13",
                    },
                    {
                        "title": "Inquiry",
                        "icon": "inquiry",
                        "ib": "The PYP is built on inquiry: children learn by asking, investigating and constructing understanding, not by receiving it. The IB learner is an inquirer first — someone who never stops asking.",
                        "quote": "“My Lord, increase me in knowledge.”",
                        "source": "The Qur’an, 20:114",
                    },
                    {
                        "title": "Character",
                        "icon": "character",
                        "ib": "Of the ten learner-profile attributes, more than half are about character rather than intellect: principled, caring, open-minded, balanced, reflective, courageous. The IB measures a school by the people it produces, not only the marks.",
                        "quote": "“I was sent only to perfect good character.”",
                        "source": "The Prophet Muhammad, peace be upon him · Hadith (Musnad Aḥmad)",
                    },
                ],
                min_items=1,
                max_items=6,
                item_name="pair",
            ),
            closing=Text(
                "Closing sentence",
                "We are a school rooted in faith. The Primary Years Programme is the framework through which our children learn; the values in which they learn are ours, and every family is welcome here. That is the combination we were looking for, and we did not find it anywhere else.",
                max_length=500, multiline=True, help="Shown under the pairs.",
            ),
        ),
        Section(
            "access",
            "Why for these children",
            anchor="access",
            optional=True,
            help="Two photographs on the left; on the right, why an IB education should reach Akkalkuwa.",
            menu_label=menu_label("Access"),
            **heading("Access", "Why for *These Children.*", "The best education in the world is mostly reserved for those who can pay for it. We think that is a failure of imagination, not of economics."),
            image=Image("Large photograph", {"asset": "newspaper-cutting"}, shape="portrait"),
            inset=Image("Small photograph", {"asset": "newspapers-group"}, shape="portrait", help="Overlaps the corner of the large photograph."),
            intro=Text(
                "Opening sentence",
                "In India the IB is almost entirely a programme for the wealthy, in the big cities. We intend to show that it does not have to be.",
                max_length=300, multiline=True, help="The larger text beside the photographs.",
            ),
            body=Paragraphs(
                "Text",
                "Our commitment is simple: an IB education at a fee a family in Akkalkuwa can afford. We do not get there by cutting what matters — teacher training and teacher pay are protected. We get there the way Jamia Islamia Ishaatul Uloom has always worked: through the support of the Trust and of those who share its purpose, so that what a family pays is not what the education costs.\n\n"
                "The PYP works in ordinary places. Akkalkuwa is an ordinary place.",
                max_length=2000, help=PARAGRAPH_HELP,
            ),
            last=Text(
                "Closing sentence",
                "And it gives us something harder to measure: a child from Akkalkuwa who has spent five years as an inquirer, a thinker and a communicator walks into Grade 6 — and into the rest of life — believing that where you are born does not decide what you can become.",
                max_length=400, multiline=True, help="Shown last, set apart from the text above.",
            ),
        ),
        Section(
            "practice",
            "What it means for your child",
            anchor="in-practice",
            optional=True,
            help="Two lists on a deep green band: what changes in the classroom, and what stays the same.",
            menu_label=menu_label("In Practice"),
            **heading("In Practice", "What It Means for *Your Child.*", "The PYP is being offered in Grades 1–5 on a trial basis during candidacy. Here is what changes in the classroom, and what does not."),
            changes_title=Text("First list: heading", "What *changes*", max_length=40, required=True, help=ACCENT_HELP),
            changes=Lines(
                "First list: points",
                [
                    "Lessons are organised around units of inquiry — big questions that bring subjects together — rather than one textbook chapter at a time.",
                    "Children are expected to ask, investigate, explain and reflect, not only to answer. Classrooms are busier and more talkative.",
                    "Assessment looks at understanding and skills over time, through work the children actually do, not only through term examinations.",
                    "The learner profile is used openly: children know what it means to be principled or open-minded, and are noticed when they are.",
                    "Every PYP teacher receives sustained professional development and is supported by an experienced leadership team.",
                ],
                min_items=1, max_items=8, max_length=240,
            ),
            stays_title=Text("Second list: heading", "What *stays*", max_length=40, required=True, help=ACCENT_HELP),
            stays=Lines(
                "Second list: points",
                [
                    "English remains the medium of instruction; Hindi and Marathi are taught; Urdu is an optional additional language.",
                    "Reading, writing and mathematics are taught rigorously every day — inside the inquiry, not instead of it.",
                    "Grades 6–10 continue on the Maharashtra State Board, leading to the Grade 10 board examination.",
                    "The school’s culture — rooted in faith, respectful of every faith — is unchanged.",
                    "Fees remain within reach of our families.",
                ],
                min_items=1, max_items=8, max_length=240,
            ),
        ),
        Section(
            "teachers",
            "What it means for our teachers",
            anchor="teachers",
            optional=True,
            help="Text on the left and a photograph on the right.",
            menu_label=menu_label("Teachers"),
            **heading("Our Teachers", "What It Means for *Our Teachers.*", "The IB cannot be bought or installed. It exists only in teachers who have learned to teach this way."),
            body=Paragraphs(
                "Text",
                "Almost every teacher at AAEMS was new to the PYP when we began, and we chose to see that as the point rather than the problem: a school that develops its own teachers into people capable of running quality institutions anywhere is building something larger than one campus.\n\n"
                "That is why professional development is protected in our budget, why our leadership team treats teacher growth as part of its own job, and why we recruit across India and abroad for people who would rather build a school than inherit one. If that describes you, read our [Careers page](/careers).",
                max_length=2000, help=PARAGRAPH_HELP + " Write [words](/careers) to make words a link.",
            ),
            image=Image("Photograph", {"asset": "values-caring", "position": "50% 30%"}, shape="landscape"),
        ),
        Section(
            "journey",
            "Where we are",
            anchor="where-we-are",
            help="The school’s IB candidacy: the statement, the four stages to authorization and what we can promise. The IB candidacy logo beside the headline is fixed.",
            menu_label=menu_label("Where We Are"),
            eyebrow=Text("Small label", "The Journey", max_length=60, markup=False, help="The short line in capitals above the headline."),
            title=Text("Headline", "Where *We Are.*", max_length=90, required=True, help=ACCENT_HELP),
            lead=Text(
                "Candidacy statement",
                "AAEMS became a Candidate School[*] for the Primary Years Programme in October 2026. Candidacy is the period in which a school implements the programme under the IB’s guidance, trains its teachers, builds its policies and practices, and is visited and evaluated by the IB before a decision on authorization is made.",
                max_length=600, multiline=True, help="The larger text beside the headline. " + IB_REQUIRED,
            ),
            callout=Text(
                "Trial-basis statement",
                "During this period the PYP is not being offered under authorized status but only on a trial basis, as a candidate school. Candidate status gives no guarantee that authorization will be granted. We say this plainly because it is true, and because a school that asks its children to be principled should be principled about its own status.",
                max_length=600, multiline=True, help="The boxed note. " + IB_REQUIRED,
            ),
            steps=List(
                "Stages to authorization",
                {
                    "title": Text("Stage", max_length=40, markup=False, required=True),
                    "text": Text("Description", max_length=200, multiline=True),
                    "state": Choice("Progress", STATES, default="next",
                                    help="Mark one stage “Where we are now”: it is highlighted and labelled."),
                },
                default=[
                    {"title": "Consideration", "text": "The school studies the programme and prepares to apply.", "state": "done"},
                    {"title": "Candidacy", "text": "Since October 2026: the PYP runs in Grades 1–5 on a trial basis, teachers train and policies are built.", "state": "now"},
                    {"title": "Verification visit", "text": "The IB visits the school to see the programme in practice.", "state": "next"},
                    {"title": "Authorization decision", "text": "The IB decides whether to authorize the school. It is not guaranteed.", "state": "next"},
                ],
                min_items=4,
                max_items=4,
                item_name="stage",
                help="Always four stages, shown in a row joined by a line.",
            ),
            here_label=Text("Label on the current stage", "We are here", max_length=30, markup=False),
            closing=Text(
                "Closing sentence",
                "What we can promise is the work: an experienced PYP leadership team, teachers in sustained training, and a programme already running in Grades 1–5 that you are welcome to come and see.",
                max_length=400, multiline=True, help="Shown under the stages.",
            ),
        ),
        Section(
            "questions",
            "The questions parents ask",
            elsewhere=[
                Elsewhere("The questions and answers themselves", collection="faq", query="page__exact=why-ib"),
            ],
            anchor="questions",
            optional=True,
            help="The heading above the questions and answers.",
            menu_label=menu_label("Questions"),
            **heading("Honest Questions", "The Questions *Parents Ask.*", None),
        ),
        Section(
            "closing",
            "Closing quotation",
            optional=True,
            help="The dark green band at the end of the page: a quotation, a sentence and two buttons.",
            eyebrow=Text("Small label", "One Community at a Time", max_length=60, markup=False, help="The short line in capitals above the quotation."),
            quote=Text("Quotation", "“…and made you peoples and tribes so that you may come to know one another.”", max_length=300, multiline=True, markup=False, required=True),
            source=Text("Quotation source", "The Qur’an, 49:13", max_length=100, markup=False),
            text=Text(
                "Text",
                "The IB wants children who recognise their common humanity. So do we. We are building a school in Akkalkuwa where that recognition begins — one classroom, one community at a time.",
                max_length=400, multiline=True,
            ),
            actions=buttons([("See the Primary Years Programme", "/academics#primary"), ("Book a Campus Visit", "/book-a-visit")]),
        ),
    ],
)
