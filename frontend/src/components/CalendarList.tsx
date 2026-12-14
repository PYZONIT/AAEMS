"use client";

import { useEffect, useMemo, useState } from "react";
import type { CalendarContent } from "@/content/types";
import { formatDateRange, tagWords, formatDays, groupByMonth, weekday, type CalendarEvent, type EventCategory } from "@/data/calendar";
import { todayISO } from "@/lib/api";

type Filter = "all" | Exclude<EventCategory, "term">;

type ListWords = CalendarContent["list_words"];

/** "holiday / holidays" → ["holiday", "holidays"] */
const nouns = (text: string): [string, string] => {
  const [one, many] = text.split("/").map((part) => part.trim());
  return [one, many || one];
};


/**
 * The year, month by month, with a category filter.
 * Nothing here carries data-reveal / data-split: React re-renders this list when the
 * filter changes, and the motion script must not rewrite markup React owns.
 */
export default function CalendarList({ events, emptyText, words }: { events: CalendarEvent[]; emptyText: string; words: ListWords }) {
  const filters: { id: Filter; label: string; noun: [string, string] }[] = [
    { id: "all", label: words.filter_all, noun: nouns(words.count_all) },
    { id: "holiday", label: words.filter_holiday, noun: nouns(words.count_holiday) },
    { id: "exam", label: words.filter_exam, noun: nouns(words.count_exam) },
    { id: "ptm", label: words.filter_ptm, noun: nouns(words.count_ptm) },
    { id: "event", label: words.filter_event, noun: nouns(words.count_event) },
  ];
  const categoryLabel = tagWords(words);
  const [filter, setFilter] = useState<Filter>("all");
  /* Phones: months that are over fold away; a tap opens one */
  const [opened, setOpened] = useState<string[]>([]);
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
          {words.showing} {count}
        </p>
      </div>

      {months.length ? (
        <nav className="cal-jump" aria-label="Jump to a month">
          {months.map((m) => (
            <a key={m.key} href={`#cal-${m.key}`} className={today.slice(0, 7) === m.key ? "is-current" : undefined}>
              {m.month.slice(0, 3)}
              <small>{String(m.year).slice(2)}</small>
            </a>
          ))}
        </nav>
      ) : null}

      {months.length ? (
        <div className="cal-months">
          {months.map((month) => {
            const current = today.slice(0, 7) === month.key;
            const over = today !== "" && month.key < today.slice(0, 7);
            const shut = over && !opened.includes(month.key);
            return (
              <section className={`cal-month${current ? " is-current" : ""}${over ? " is-over" : ""}${shut ? " is-shut" : ""}`} key={month.key} aria-labelledby={`cal-${month.key}`}>
                <header className="cal-month__head">
                  <h3 id={`cal-${month.key}`}>
                    {month.month} <span>{month.year}</span>
                  </h3>
                  {current ? <p className="cal-month__now">{words.this_month}</p> : null}
                  {over ? (
                    <button
                      type="button"
                      className="cal-month__toggle"
                      aria-expanded={!shut}
                      onClick={() => setOpened((o) => (o.includes(month.key) ? o.filter((k) => k !== month.key) : [...o, month.key]))}
                    >
                      {shut ? `${words.past_label} · ${month.events.length}` : words.hide_label}
                      <svg viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>
                    </button>
                  ) : null}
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
                          {event.tentative ? <span className="cal-tentative">{words.tentative}</span> : null}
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
        <p className="cal-list__empty">{emptyText}</p>
      )}
    </div>
  );
}
