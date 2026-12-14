"use client";

import { useEffect, useState } from "react";
import { formatDateRange, type CalendarEvent, type EventCategory } from "@/data/calendar";
import { todayISO } from "@/lib/api";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Days between two YYYY-MM-DD dates, counted in UTC so no time zone shifts the answer. */
function daysBetween(a: string, b: string) {
  const t = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  return Math.round((t(b) - t(a)) / 86400000);
}

/**
 * The next dates from today, as a tear-off calendar page. Worked out in the browser only:
 * the server cannot know the visitor's date, so it renders the year's first event until then.
 */
type Copy = { next_label: string; now_label: string; done_label: string; done_text: string };

export default function NextUp({ events, copy, tags }: { events: CalendarEvent[]; copy: Copy; tags: Record<EventCategory, string> }) {
  const [today, setToday] = useState("");
  useEffect(() => {
    const f = window.requestAnimationFrame(() => setToday(todayISO()));
    return () => window.cancelAnimationFrame(f);
  }, []);

  const sorted = [...events].sort((a, b) => a.start_date.localeCompare(b.start_date));
  const upcoming = today ? sorted.filter((e) => (e.end_date ?? e.start_date) >= today) : sorted;
  const next = upcoming[0];
  const after = upcoming.slice(1, 4);

  if (!next) {
    return (
      <div className="nu">
        <p className="nu__label">{copy.done_label}</p>
        <p className="nu__empty">{copy.done_text}</p>
      </div>
    );
  }

  const running = today && next.start_date <= today;
  const days = today ? daysBetween(today, next.start_date) : null;
  const when = running ? copy.now_label : days === 0 ? "Today" : days === 1 ? "Tomorrow" : days !== null ? `In ${days} days` : "";

  return (
    <div className="nu">
      <div className="nu__page">
        <span className="nu__rings" aria-hidden="true"><i /><i /></span>
        <p className="nu__month">{MONTHS[+next.start_date.slice(5, 7) - 1]} {next.start_date.slice(0, 4)}</p>
        <p className="nu__day">{+next.start_date.slice(8, 10)}</p>
        <p className="nu__when" aria-live="polite">{when}</p>
      </div>
      <div className="nu__info">
        <p className="nu__label">{copy.next_label}</p>
        <p className="nu__title">{next.title}</p>
        <p className="nu__date">
          {formatDateRange(next.start_date, next.end_date)}
          <span className={`pill cal-pill cal-pill--${next.category}`}>{tags[next.category]}</span>
          {next.tentative ? <span className="cal-tentative">Tentative</span> : null}
        </p>
        {after.length ? (
          <ul className="nu__after">
            {after.map((e) => (
              <li key={`${e.start_date}-${e.title}`}>
                <time dateTime={e.start_date}>{formatDateRange(e.start_date, e.end_date)}</time>
                <span>{e.title}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
