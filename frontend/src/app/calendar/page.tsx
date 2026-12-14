import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Cta, SectionHead, delay } from "@/components/Blocks";
import NextUp from "@/components/NextUp";
import CalendarList from "@/components/CalendarList";
import Icon from "@/components/Icon";
import SiteScripts from "@/components/SiteScripts";
import { Inline } from "@/components/Text";
import { getEvents } from "@/lib/cms";
import { contentMeta, getPage } from "@/lib/content";
import { calendarLinks, events as localEvents, formatDateRange, tagWords } from "@/data/calendar";
import "@/styles/routes/calendar.css";
import Crumbs from "@/components/Crumbs";

/* The words here are edited under Website pages → School Calendar (backend/cms/pages/calendar.py);
   the dates under Calendar. The kinds of date (Holiday, Exam…) and the Google Calendar links stay in code. */
export function generateMetadata(): Promise<Metadata> {
  return contentMeta("calendar", "/calendar");
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default async function CalendarPage() {
  // The calendar comes from the CMS when it is connected; otherwise the dates published on the official site
  const [cms, page] = await Promise.all([getEvents(), getPage("calendar")]);
  const events = cms ?? localEvents;
  const { hero, key_dates: keys, months, list_words: words, live, cta } = page;
  const categoryLabel = tagWords(words);
  const links = calendarLinks(keys.calendar_id);
  const keyDates = events.filter((event) => event.is_key_date);
  return (
    <>
      {/* Hero: the year on the left, the next date as a tear-off calendar page on the right */}
      <section className="cax-hero" data-page-hero>
        <div className="container cax-hero__grid">
          <div className="cax-hero__copy">
            <Crumbs current={hero.crumb} />
            <p className="eyebrow" data-intro>{hero.eyebrow}</p>
            <h1 className="cax-hero__title" data-split>
              <Inline text={hero.title} />
            </h1>
            <p className="cax-hero__lead" data-intro>
              <Inline text={hero.lead} />
            </p>
            {hero.actions.length ? (
              <div className="cax-hero__actions" data-intro>
                {hero.actions.map((a, i) => (
                  <a key={a.href + a.label} className={i === 0 ? "btn" : "btn btn--ghost-dark"} href={a.href} data-magnetic>{a.label} <Icon name="arrow" /></a>
                ))}
              </div>
            ) : null}
            <ul className="cax-legend" data-intro aria-label="Kinds of dates">
              {(["holiday", "exam", "ptm", "event", "term"] as const).map((c) => (
                <li key={c}><span className={`cax-dot cax-dot--${c}`} aria-hidden="true" />{categoryLabel[c]}</li>
              ))}
            </ul>
          </div>
          <div data-intro>
            <NextUp events={events} copy={hero} tags={categoryLabel} />
          </div>
        </div>
      </section>

      {/* Key dates */}
      <section className="section cal-key surface-forest-deep" id="key-dates" aria-labelledby="key-title">
        <div className="container">
          <SectionHead id="key-title" eyebrow={keys.eyebrow} title={keys.title} lead={keys.lead} />

          <div className="cal-subscribe" data-reveal>
            <div className="cal-subscribe__actions">
              <a className="btn btn--gold" href={links.google} target="_blank" rel="noopener" data-magnetic>
                {keys.google_label} <Icon name="calendar" />
              </a>
              <a className="btn btn--ghost-light" href={links.webcal} data-magnetic>
                {keys.subscribe_label} <Icon name="arrow" />
              </a>
            </div>
            {keys.note ? (
              <p className="note">
                <Inline text={keys.note} />
              </p>
            ) : null}
          </div>

          <ol className="cax-keys">
            {keyDates.map((event, i) => (
              <li key={`${event.start_date}-${event.title}`} className={`cax-key cax-key--${event.category}`} data-reveal style={{ ...delay((i % 4) * 70), "--i": i } as CSSProperties}>
                <span className="cax-key__leaf" aria-hidden="true">
                  <small>{MONTHS[+event.start_date.slice(5, 7) - 1]}</small>
                  <strong>{+event.start_date.slice(8, 10)}</strong>
                </span>
                <span className="cax-key__body">
                  <span className="cax-key__title">{event.title}</span>
                  <time dateTime={event.start_date}>{formatDateRange(event.start_date, event.end_date)}</time>
                </span>
                <span className={`pill cal-pill cal-pill--${event.category}`}>{categoryLabel[event.category]}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Month by month */}
      <section className="section cal-year surface-ivory" id="months" aria-labelledby="months-title">
        <div className="container">
          <SectionHead id="months-title" eyebrow={months.eyebrow} title={months.title} lead={months.lead} />
          <CalendarList events={events} emptyText={months.empty} words={words} />
        </div>
      </section>

      {/* The live calendar */}
      {live.visible ? (
        <section className="section cal-live surface-sage" id="live" aria-labelledby="live-title">
          <div className="container grid-12 cal-live__grid">
            <div className="cal-live__text">
              <p className="eyebrow" data-reveal>
                {live.eyebrow}
              </p>
              <h2 id="live-title" data-split>
                <Inline text={live.title} />
              </h2>
              <p className="lead" data-reveal style={delay(120)}>
                <Inline text={live.lead} />
              </p>
              {live.link_label ? (
                <a className="link-arrow" href={links.google} target="_blank" rel="noopener" data-reveal style={delay(180)}>
                  {live.link_label} <Icon name="arrow" />
                </a>
              ) : null}
            </div>
            <div className="cal-live__frame" data-reveal style={delay(100)}>
              <iframe src={links.embed} title="AAEMS school calendar (live, from Google Calendar)" loading="lazy"></iframe>
            </div>
          </div>
        </section>
      ) : null}

      <Cta eyebrow={cta.eyebrow} title={cta.title} text={cta.text} actions={cta.actions} image={cta.image} />
      <SiteScripts />
    </>
  );
}
