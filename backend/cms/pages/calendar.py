"""School Calendar (/calendar). Defaults are the wording published on the page.

The dates themselves are not here: they are edited under Calendar (cms.CalendarEvent).
"""

import re
from urllib.parse import unquote

from .common import ACCENT_HELP, buttons, cta, heading  # noqa: F401
from .fields import Choice, Elsewhere, Image, Lines, Link, List, Page, Paragraphs, Section, Text, Toggle, Url  # noqa: F401

CALENDAR_ID = "c_c942d3f42a5fc0b9b93f127313dd0fee97cfd7912555fa2bb0bbb6a19aad2e5a@group.calendar.google.com"
CALENDAR_ID_RE = re.compile(r"^[\w.+\-]+@[\w.\-]+\.[a-z]{2,}$", re.I)


class GoogleCalendarId(Text):
    """The school's public Google Calendar. Takes the Calendar ID, or any of the calendar's own links pasted
    whole (the ID is read out of them), so the office never has to pick the ID out of a long address."""

    def clean(self, value, path, errors):
        value = value if isinstance(value, str) else ""
        found = re.search(r"(?:[?&](?:src|cid)=|/ical/)([^&/\s]+)", value)
        if found:
            value = unquote(found.group(1))
        value = super().clean(value, path, errors)
        if value and not CALENDAR_ID_RE.match(value):
            errors.add(path, "This does not look like a Google Calendar ID. In Google Calendar open Settings, choose the "
                             "school calendar, and copy the “Calendar ID” under “Integrate calendar”.")
        return value


YEAR_HELP = "Remember to change the year here when the new calendar is published."

COUNT_HELP = "One date, then a slash, then several dates: “holiday / holidays”. Reads “Showing 1 holiday”, “Showing 5 holidays”."

PAGE = Page(
    'calendar',
    'School Calendar',
    '/calendar',
    help='The words around the calendar. Dates are edited under Calendar.',
    seo=(
        'School Calendar',
        'The AAEMS school calendar for 2026-27: term dates, examinations, holidays, parent-teacher meetings and events, with a live calendar to add to your phone.',
    ),
    sections=[
        Section(
            "hero",
            "Opening banner",
            elsewhere=[
                Elsewhere("The next date shown on the calendar page", collection="event"),
            ],
            help="The top of the page: headline, introduction and two buttons, with the next date shown as a calendar page on the right.",
            crumb=Text("Name in the breadcrumb trail", "Calendar", max_length=40, markup=False, required=True, help="The last part of the small “Home / …” line above the headline."),
            eyebrow=Text("Small label", "Academic Year 2026–27", max_length=60, markup=False, help="The short line in capitals above the headline. " + YEAR_HELP),
            title=Text("Headline", "School *Calendar.*", max_length=70, required=True, help=ACCENT_HELP),
            lead=Text(
                "Introduction",
                "Academic year 2026–27: term dates, examinations, holidays, parent–teacher meetings and events.",
                max_length=300,
                multiline=True,
                help=YEAR_HELP,
            ),
            actions=buttons([("Key Dates", "#key-dates"), ("Month by Month", "#months")]),
            next_label=Text("Label over the next date", "Coming up next", max_length=40, markup=False, required=True,
                            help="Beside the tear-off calendar page, which always shows the next date from the school calendar."),
            now_label=Text("Word for a date that has started", "Happening now", max_length=30, markup=False, required=True,
                           help="Shown on the tear-off page while the next date is under way (for example, during the exams)."),
            done_label=Text("Label when the year is over", "Coming up", max_length=40, markup=False),
            done_text=Text("Message when the year is over", "All the dates for this year have passed. The next calendar will appear here.",
                           max_length=200, markup=False, help="Shown once every date in the calendar has passed."),
        ),
        Section(
            "key_dates",
            "Key dates",
            anchor="key-dates",
            help="On a deep green background: the buttons to add the calendar to a phone, then the year's key dates.",
            elsewhere=[Elsewhere("The key dates: any date marked “Key date” in the calendar", collection="event", query="is_key_date__exact=1")],
            **heading(
                "At a Glance",
                "Key *Dates.*",
                "The dates that shape the year. Add the calendar to your phone and every change reaches you automatically.",
            ),
            google_label=Text("Google Calendar button", "Add to Google Calendar", max_length=60, markup=False, required=True,
                              help="Opens the school's Google Calendar so a visitor can add it."),
            subscribe_label=Text("Subscribe button", "Subscribe (iPhone / Outlook)", max_length=60, markup=False, required=True,
                                 help="Opens the calendar in the phone's or computer's own calendar app."),
            calendar_id=GoogleCalendarId(
                "Google Calendar ID", CALENDAR_ID, max_length=200, markup=False, required=True,
                help="The school's public Google Calendar, used by both buttons and by “The live calendar” below. Change it only "
                     "if the school moves to a different calendar. In Google Calendar: Settings → the school calendar → "
                     "Integrate calendar → Calendar ID. You can also paste the calendar's public link.",
            ),
            note=Text(
                "Note under the buttons",
                "On an iPhone the Subscribe link opens the Calendar app; on Android use “Add to Google Calendar”.",
                max_length=300,
                multiline=True,
            ),
        ),
        Section(
            "months",
            "Month by month",
            anchor="months",
            help="The heading above the full list of the year's dates, which visitors can filter.",
            elsewhere=[Elsewhere("The dates themselves: holidays, examinations, PTMs and events", collection="event")],
            **heading(
                "The Whole Year",
                "Month *by Month.*",
                "Holidays, examinations, PTMs and school events for 2026–27. Dates marked “tentative” depend on the sighting of the moon.",
            ),
            empty=Text("Message when a filter finds nothing", "No dates of this kind are listed for this year.", max_length=120, markup=False),
        ),
        Section(
            "list_words",
            "Words in the date list",
            help="The small words around the dates: the coloured tags, the filter buttons and the count. The dates themselves are edited in the Calendar list.",
            elsewhere=[Elsewhere("The dates themselves", collection="event")],
            cat_holiday=Text("Tag: holiday", "Holiday", max_length=20, markup=False, required=True),
            cat_exam=Text("Tag: exam", "Exam", max_length=20, markup=False, required=True),
            cat_ptm=Text("Tag: PTM", "PTM", max_length=20, markup=False, required=True),
            cat_event=Text("Tag: event", "Event", max_length=20, markup=False, required=True),
            cat_term=Text("Tag: term", "Term", max_length=20, markup=False, required=True, help="Term dates show this tag; they have no filter button of their own."),
            filter_all=Text("Filter button: everything", "All", max_length=20, markup=False, required=True),
            filter_holiday=Text("Filter button: Holidays", "Holidays", max_length=20, markup=False, required=True),
            filter_exam=Text("Filter button: Examinations", "Examinations", max_length=20, markup=False, required=True),
            filter_ptm=Text("Filter button: PTMs", "PTMs", max_length=20, markup=False, required=True),
            filter_event=Text("Filter button: Events", "Events", max_length=20, markup=False, required=True),
            showing=Text("Word before the count", "Showing", max_length=20, markup=False, help="Reads “Showing 12 dates” beside the filter."),
            count_all=Text("Counting words: everything", "date / dates", max_length=40, markup=False, required=True, help=COUNT_HELP),
            count_holiday=Text("Counting words: Holidays", "holiday / holidays", max_length=40, markup=False, required=True, help=COUNT_HELP),
            count_exam=Text("Counting words: Examinations", "examination / examinations", max_length=40, markup=False, required=True, help=COUNT_HELP),
            count_ptm=Text("Counting words: PTMs", "PTM / PTMs", max_length=40, markup=False, required=True, help=COUNT_HELP),
            count_event=Text("Counting words: Events", "event / events", max_length=40, markup=False, required=True, help=COUNT_HELP),
            this_month=Text("Label on the current month", "This month", max_length=30, markup=False),
            past_label=Text("Phones: button on a past month", "Past", max_length=20, markup=False, help="On phones, months that are over fold away behind “Past · 4”."),
            hide_label=Text("Phones: button to fold a month", "Hide", max_length=20, markup=False),
            tentative=Text("Tag on tentative dates", "Tentative", max_length=20, markup=False, help="Beside dates that depend on the sighting of the moon."),
        ),
        Section(
            "live",
            "The live calendar",
            anchor="live",
            optional=True,
            help="On a sage-green background: the school's Google Calendar, shown live beside a short note. Which calendar is "
                 "shown is set under Key dates (Google Calendar ID).",
            **heading(
                "Live",
                "The Live *Calendar.*",
                "Updated by the school office. If a date above and a date here ever differ, this one is current.",
            ),
            link_label=Text("Link under the text", "Add to Google Calendar", max_length=60, markup=False,
                            help="Opens the school's Google Calendar. Leave empty to hide it."),
        ),
        cta(
            "School Office",
            "We're Here *to Help.*",
            "Have a question not answered here? The school office is happy to speak with you directly.",
            [("Contact the Office", "/contact"), ("Admissions", "/admissions")],
            image="campus-lawn",
            position="50% 45%",
        ),
    ],
)
