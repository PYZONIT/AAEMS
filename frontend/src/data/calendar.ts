/**
 * School calendar for the academic year 2026–27, exactly as published on the official
 * site's "Month by Month" list. Nothing here is invented. When the CMS is connected these
 * rows come from it instead; the shape matches the backend's calendar events.
 */
export type EventCategory = "holiday" | "exam" | "ptm" | "event" | "term";

export type CalendarEvent = {
  title: string;
  /** YYYY-MM-DD */
  start_date: string;
  /** YYYY-MM-DD, for events that run over several days. */
  end_date: string | null;
  category: EventCategory;
  is_key_date: boolean;
  /** Depends on the sighting of the moon (or is otherwise still to be confirmed). */
  tentative: boolean;
};

export const academicYear = "2026–27";

/** The school's public Google Calendar, from its Calendar ID (edited under School Calendar → Key dates) */
export function calendarLinks(calendarId: string) {
  const id = encodeURIComponent(calendarId.trim());
  return {
    google: `https://calendar.google.com/calendar/u/0/r?cid=${id}`,
    webcal: `webcal://calendar.google.com/calendar/ical/${id}/public/basic.ics`,
    embed: `https://calendar.google.com/calendar/embed?src=${id}&ctz=Asia%2FKolkata&mode=AGENDA&showTitle=0&showPrint=0&showTabs=1&showCalendars=0&showTz=0&bgcolor=%23FFFFFF`,
  };
}


export const events: CalendarEvent[] = [
  { title: "Holiday – Good Friday", start_date: "2026-04-03", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Annual Examinations", start_date: "2026-04-06", end_date: "2026-04-16", category: "exam", is_key_date: true, tentative: false },
  { title: "Holiday – Ambedkar Jayanti", start_date: "2026-04-14", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Annual Result Day", start_date: "2026-05-01", end_date: null, category: "exam", is_key_date: true, tentative: false },
  { title: "Summer Vacation", start_date: "2026-05-02", end_date: "2026-06-13", category: "holiday", is_key_date: true, tentative: false },
  { title: "School Starts for the Teachers", start_date: "2026-06-01", end_date: null, category: "term", is_key_date: true, tentative: false },
  { title: "Admissions (Grades 6–10)", start_date: "2026-06-06", end_date: null, category: "term", is_key_date: true, tentative: false },
  { title: "School Starts for the Students", start_date: "2026-06-14", end_date: null, category: "term", is_key_date: true, tentative: false },
  { title: "Holiday – Muharram", start_date: "2026-06-26", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "PYP Programme of Inquiry Launch", start_date: "2026-07-10", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "English Day", start_date: "2026-07-14", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "English Reading Day (Mela)", start_date: "2026-07-18", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Social Science Quiz", start_date: "2026-07-21", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Marathi Reading Day (Mela)", start_date: "2026-07-25", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "English Language Day celebration", start_date: "2026-08-04", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Holiday – Adivasi Day", start_date: "2026-08-09", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Science Quiz (Grades 7–8)", start_date: "2026-08-11", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "One Hour with Muslim Freedom Fighters and Ulama", start_date: "2026-08-13", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Independence Day", start_date: "2026-08-15", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Unit Test I", start_date: "2026-08-16", end_date: "2026-08-25", category: "exam", is_key_date: true, tentative: false },
  { title: "Design Competition", start_date: "2026-08-20", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Marathi Reading Day (Mela)", start_date: "2026-08-22", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Holiday – Eid-e-Milad", start_date: "2026-08-26", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Holiday – Raksha Bandhan", start_date: "2026-08-28", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "National Sports Day", start_date: "2026-08-29", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "First PTM & Open House", start_date: "2026-08-31", end_date: null, category: "ptm", is_key_date: true, tentative: false },
  { title: "Teachers’ Day", start_date: "2026-09-05", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Marathi Reading Day (Mela)", start_date: "2026-09-12", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Holiday – Ganesh Chaturthi / Hindi Diwas", start_date: "2026-09-14", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "World Ozone Day & Maharashtra Geography", start_date: "2026-09-16", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Sports Day", start_date: "2026-09-19", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Science Quiz (Grades 5–6)", start_date: "2026-09-21", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Sports", start_date: "2026-09-23", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "English Reading Day (Mela)", start_date: "2026-09-26", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Holiday – Gandhi Jayanti", start_date: "2026-10-02", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Marathi Abhijat Bhasha Gaurav Din", start_date: "2026-10-03", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Sports Day", start_date: "2026-10-07", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "First Term Examinations", start_date: "2026-10-17", end_date: "2026-10-28", category: "exam", is_key_date: true, tentative: false },
  { title: "Holiday – Dussehra", start_date: "2026-10-20", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "English literature celebration", start_date: "2026-10-22", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "English Reading Day (Mela)", start_date: "2026-10-24", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Sports Day", start_date: "2026-10-24", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "National Unity Day", start_date: "2026-10-31", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Second PTM & Open House", start_date: "2026-11-04", end_date: null, category: "ptm", is_key_date: true, tentative: false },
  { title: "Holiday – Diwali", start_date: "2026-11-05", end_date: "2026-11-17", category: "holiday", is_key_date: false, tentative: false },
  { title: "Holiday – Dhan Teras", start_date: "2026-11-06", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Marathi Reading Day (Mela)", start_date: "2026-11-07", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Urdu Day", start_date: "2026-11-09", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "National Education Day", start_date: "2026-11-11", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Children’s Day", start_date: "2026-11-14", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Sports Day", start_date: "2026-11-21", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Holiday – Guru Nanak Jayanti", start_date: "2026-11-24", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Constitution Day", start_date: "2026-11-26", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Science Exhibition (Grades 1–10)", start_date: "2026-11-27", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Hindi Day", start_date: "2026-12-05", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Human Rights Day", start_date: "2026-12-10", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Marathi Reading Day (Mela)", start_date: "2026-12-12", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Sports Day", start_date: "2026-12-12", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Science Quiz (Grades 9–10)", start_date: "2026-12-15", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "National Mathematics Day", start_date: "2026-12-22", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Holiday – Christmas", start_date: "2026-12-25", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "English Reading Day (Mela)", start_date: "2026-12-26", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Fun Fair", start_date: "2026-12-28", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Zero Day", start_date: "2027-01-02", end_date: null, category: "term", is_key_date: true, tentative: false },
  { title: "Unit Test II & Preliminary Examination", start_date: "2027-01-02", end_date: "2027-01-11", category: "exam", is_key_date: true, tentative: false },
  { title: "Holiday – Shab-e-Meraj", start_date: "2027-01-06", end_date: null, category: "holiday", is_key_date: false, tentative: true },
  { title: "Marathi Reading Day (Mela)", start_date: "2027-01-09", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Vishwa Hindi Diwas", start_date: "2027-01-11", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "National Youth Day", start_date: "2027-01-12", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Holiday – Makar Sankranti", start_date: "2027-01-15", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Marathi Bhasha Samvardhan Din", start_date: "2027-01-18", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Design & Computation Competition", start_date: "2027-01-19", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Third PTM & Open House", start_date: "2027-01-21", end_date: null, category: "ptm", is_key_date: true, tentative: false },
  { title: "English Reading Day (Mela)", start_date: "2027-01-23", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Holiday – Shab-e-Barat", start_date: "2027-01-25", end_date: null, category: "holiday", is_key_date: false, tentative: true },
  { title: "Grade 10 Farewell", start_date: "2027-01-26", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Republic Day", start_date: "2027-01-26", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Exhibition", start_date: "2027-01-30", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "English Language Day – Competitions", start_date: "2027-02-02", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Ramzan begins", start_date: "2027-02-09", end_date: null, category: "holiday", is_key_date: false, tentative: true },
  { title: "SSC Board Examinations (Grade 10)", start_date: "2027-02-15", end_date: "2027-03-15", category: "exam", is_key_date: true, tentative: false },
  { title: "Ramzan – 2nd Ashrah", start_date: "2027-02-18", end_date: null, category: "holiday", is_key_date: false, tentative: true },
  { title: "Holiday – Chhatrapati Shivaji Maharaj Jayanti", start_date: "2027-02-19", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Reading Week (English)", start_date: "2027-02-20", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Ramzan – 3rd Ashrah", start_date: "2027-02-25", end_date: null, category: "holiday", is_key_date: false, tentative: true },
  { title: "Marathi Diwas Speech Competition", start_date: "2027-02-27", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "National Science Day can be scheduled to be celebrated on Monday tentative", start_date: "2027-02-28", end_date: null, category: "event", is_key_date: false, tentative: true },
  { title: "Holiday – Maha Shivratri", start_date: "2027-03-06", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "International Women’s Day", start_date: "2027-03-09", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Holiday – Eid ul-Fitr", start_date: "2027-03-10", end_date: null, category: "holiday", is_key_date: false, tentative: true },
  { title: "Mathematics Day", start_date: "2027-03-13", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Reading Week (Marathi)", start_date: "2027-03-13", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Map-Based Activity", start_date: "2027-03-14", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "English Reading Day (Mela)", start_date: "2027-03-20", end_date: null, category: "event", is_key_date: false, tentative: false },
  { title: "Holiday – Holi", start_date: "2027-03-22", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Holiday – Good Friday", start_date: "2027-03-26", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Annual Examinations", start_date: "2027-04-01", end_date: "2027-04-15", category: "exam", is_key_date: true, tentative: false },
  { title: "Holiday – Gudi Padwa", start_date: "2027-04-07", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Holiday – Dr. Babasaheb Ambedkar Jayanti", start_date: "2027-04-14", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Holiday – Ram Navami", start_date: "2027-04-15", end_date: null, category: "holiday", is_key_date: false, tentative: false },
  { title: "Annual Result Day", start_date: "2027-05-01", end_date: null, category: "exam", is_key_date: true, tentative: false },
];

/* ---- Dates ---------------------------------------------------------------
   Formatting is done by hand from the YYYY-MM-DD strings: no Date object and no
   locale, so the server and every browser print exactly the same text. */

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;

function parts(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return { year, month, day };
}

/** "3 Apr 2026" · "6–16 Apr 2026" · "2 May – 13 Jun 2026" · "28 Dec 2026 – 2 Jan 2027" */
export function formatDateRange(start: string, end: string | null) {
  const a = parts(start);
  const single = `${a.day} ${MONTHS_SHORT[a.month - 1]} ${a.year}`;
  if (!end || end === start) return single;
  const b = parts(end);
  if (a.year !== b.year) return `${single} – ${b.day} ${MONTHS_SHORT[b.month - 1]} ${b.year}`;
  if (a.month !== b.month) return `${a.day} ${MONTHS_SHORT[a.month - 1]} – ${b.day} ${MONTHS_SHORT[b.month - 1]} ${b.year}`;
  return `${a.day}–${b.day} ${MONTHS_SHORT[a.month - 1]} ${a.year}`;
}

/** The day part alone, for lists already grouped by month: "3" · "6–16" · "2 May – 13 Jun" */
export function formatDays(start: string, end: string | null) {
  const a = parts(start);
  if (!end || end === start) return String(a.day);
  const b = parts(end);
  if (a.year === b.year && a.month === b.month) return `${a.day}–${b.day}`;
  return `${a.day} ${MONTHS_SHORT[a.month - 1]} – ${b.day} ${MONTHS_SHORT[b.month - 1]}`;
}

/** "Fri" — the weekday of a date, worked out arithmetically (Sakamoto's method), not from a locale. */
export function weekday(iso: string) {
  const { year, month, day } = parts(iso);
  const offsets = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
  const y = month < 3 ? year - 1 : year;
  const index = (y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + offsets[month - 1] + day) % 7;
  return (["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const)[index];
}

export type CalendarMonth = { key: string; month: string; year: number; events: CalendarEvent[] };

/** Events grouped under the month they start in, in date order. */
export function groupByMonth(list: CalendarEvent[]): CalendarMonth[] {
  const months: CalendarMonth[] = [];
  const sorted = list.map((event, index) => ({ event, index })).sort((x, y) => x.event.start_date.localeCompare(y.event.start_date) || x.index - y.index);
  for (const { event } of sorted) {
    const key = event.start_date.slice(0, 7);
    let group = months[months.length - 1];
    if (!group || group.key !== key) {
      const { year, month } = parts(event.start_date);
      group = { key, month: MONTHS_LONG[month - 1], year, events: [] };
      months.push(group);
    }
    group.events.push(event);
  }
  return months;
}

/** The tag on a date of each kind (edited under School Calendar → Words in the date list) */
export function tagWords(w: { cat_holiday: string; cat_exam: string; cat_ptm: string; cat_event: string; cat_term: string }): Record<EventCategory, string> {
  return { holiday: w.cat_holiday, exam: w.cat_exam, ptm: w.cat_ptm, event: w.cat_event, term: w.cat_term };
}
