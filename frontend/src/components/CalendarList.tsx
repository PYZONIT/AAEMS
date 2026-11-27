"use client";

import { useEffect, useMemo, useState } from "react";
import { categoryLabel, formatDateRange, formatDays, groupByMonth, weekday, type CalendarEvent, type EventCategory } from "@/data/calendar";
import { todayISO } from "@/lib/api";

type Filter = "all" | Exclude<EventCategory, "term">;

const filters: { id: Filter; label: string; noun: [string, string] }[] = [
  { id: "all", label: "All", noun: ["date", "dates"] },
  { id: "holiday", label: "Holidays", noun: ["holiday", "holidays"] },
  { id: "exam", label: "Examinations", noun: ["examination", "examinations"] },
  { id: "ptm", label: "PTMs", noun: ["PTM", "PTMs"] },
  { id: "event", label: "Events", noun: ["event", "events"] },
];

/**
 * The year, month by month, with a category filter.
 * Nothing here carries data-reveal / data-split: React re-renders this list when the
 * filter changes, and the motion script must not rewrite markup React owns.
 */
export default function CalendarList({ events }: { events: CalendarEvent[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  // Known only in the browser, after hydration: the server must not guess the visitor's date
  const [today, setToday] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setToday(todayISO()));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const shown = useMemo(() => (filter === "all" ? events : events.filter((event) => event.category === filter)), [events, filter]);
  const months = useMemo(() => groupByMonth(shown), [shown]);
  const active = filters.find((f) => f.id === filter) ?? filters[0];
  const count = `${shown.length} ${active.noun[shown.length === 1 ? 0 : 1]}`;

  return (
    <div className="cal-list">
      <div className="cal-list__bar">
        <div className="filters" role="group" aria-label="Show">
          {filters.map((f) => (
            <button key={f.id} type="button" className={f.id === filter ? "is-active" : undefined} aria-pressed={f.id === filter} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <p className="cal-list__count" role="status" aria-live="polite">
          Showing {count}
        </p>
      </div>

      {months.length ? (
        <div className="cal-months">
          {months.map((month) => {
            const current = today.slice(0, 7) === month.key;
            return (
              <section className={`cal-month${current ? " is-current" : ""}`} key={month.key} aria-labelledby={`cal-${month.key}`}>
                <header className="cal-month__head">
                  <h3 id={`cal-${month.key}`}>
                    {month.month} <span>{month.year}</span>
                  </h3>
                  {current ? <p className="cal-month__now">This month</p> : null}
                </header>
                <ul className="cal-events">
                  {month.events.map((event) => {
                    const past = today !== "" && (event.end_date ?? event.start_date) < today;
                    const single = !event.end_date || event.end_date === event.start_date;
                    return (
                      <li className={`cal-event${past ? " is-past" : ""}`} key={`${event.start_date}-${event.title}`}>
                        <time className="cal-event__date" dateTime={event.start_date} title={formatDateRange(event.start_date, event.end_date)}>
                          <span className="cal-event__day">{formatDays(event.start_date, event.end_date)}</span>
                          {single ? <span className="cal-event__weekday">{weekday(event.start_date)}</span> : null}
                        </time>
                        <p className="cal-event__title">
                          {event.title}
                          {event.tentative ? <span className="cal-tentative">Tentative</span> : null}
                          {past ? <span className="visually-hidden"> (past)</span> : null}
                        </p>
                        <span className={`pill cal-pill cal-pill--${event.category}`}>{categoryLabel[event.category]}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      ) : (
        <p className="cal-list__empty">No dates of this kind are listed for this year.</p>
      )}
    </div>
  );
}
