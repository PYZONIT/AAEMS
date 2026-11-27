import type { Metadata } from "next";
import { Cta, PageHero, SectionHead, delay } from "@/components/Blocks";
import CalendarList from "@/components/CalendarList";
import Icon from "@/components/Icon";
import SiteScripts from "@/components/SiteScripts";
import { getEvents } from "@/lib/cms";
import { academicYear, calendarLinks, categoryLabel, events as localEvents, formatDateRange } from "@/data/calendar";

export const metadata: Metadata = {
  title: "School Calendar",
  description:
    "AAEMS school calendar for the academic year 2026–27 — term dates, examinations, holidays, PTMs and events — with a live calendar you can add to your phone.",
  alternates: { canonical: "/calendar" },
  openGraph: { url: "/calendar", title: "School Calendar — AAEMS" },
};


export default async function CalendarPage() {
  // The calendar comes from the CMS when it is connected; otherwise the dates published on the official site
  const events = (await getEvents()) ?? localEvents;
  const keyDates = events.filter((event) => event.is_key_date);
  return (
    <>
      <PageHero
        crumb="Calendar"
        eyebrow={`Academic Year ${academicYear}`}
        title={
          <>
            School <em>Calendar.</em>
          </>
        }
        lead={`Academic year ${academicYear}: term dates, examinations, holidays, parent–teacher meetings and events.`}
        image="ali-allana"
        imagePosition="50% 50%"
        caption="The main school building, Akkalkuwa"
        actions={[
          { label: "Key Dates", href: "#key-dates" },
          { label: "Month by Month", href: "#months", variant: "ghost" },
        ]}
      />

      {/* Key dates */}
      <section className="section cal-key surface-forest-deep" id="key-dates" aria-labelledby="key-title">
        <div className="container">
          <SectionHead
            id="key-title"
            eyebrow="At a Glance"
            title={
              <>
                Key <em>Dates.</em>
              </>
            }
            lead="The dates that shape the year. Add the calendar to your phone and every change reaches you automatically."
          />

          <div className="cal-subscribe" data-reveal>
            <div className="cal-subscribe__actions">
              <a className="btn btn--gold" href={calendarLinks.google} target="_blank" rel="noopener" data-magnetic>
                Add to Google Calendar <Icon name="calendar" />
              </a>
              <a className="btn btn--ghost-light" href={calendarLinks.webcal} data-magnetic>
                Subscribe (iPhone / Outlook) <Icon name="arrow" />
              </a>
            </div>
            <p className="note">On an iPhone the Subscribe link opens the Calendar app; on Android use “Add to Google Calendar”.</p>
          </div>

          <ol className="cal-key__list" data-stagger>
            {keyDates.map((event) => (
              <li key={`${event.start_date}-${event.title}`}>
                <time dateTime={event.start_date}>{formatDateRange(event.start_date, event.end_date)}</time>
                <span className="cal-key__title">{event.title}</span>
                <span className="cal-key__tag">{categoryLabel[event.category]}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Month by month */}
      <section className="section cal-year surface-ivory" id="months" aria-labelledby="months-title">
        <div className="container">
          <SectionHead
            id="months-title"
            eyebrow="The Whole Year"
            title={
              <>
                Month <em>by Month.</em>
              </>
            }
            lead={`Holidays, examinations, PTMs and school events for ${academicYear}. Dates marked “tentative” depend on the sighting of the moon.`}
          />
          <CalendarList events={events} />
        </div>
      </section>

      {/* The live calendar */}
      <section className="section cal-live surface-sage" id="live" aria-labelledby="live-title">
        <div className="container grid-12 cal-live__grid">
          <div className="cal-live__text">
            <p className="eyebrow" data-reveal>
              Live
            </p>
            <h2 id="live-title" data-split>
              The Live <em>Calendar.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              Updated by the school office. If a date above and a date here ever differ, this one is current.
            </p>
            <a className="link-arrow" href={calendarLinks.google} target="_blank" rel="noopener" data-reveal style={delay(180)}>
              Add to Google Calendar <Icon name="arrow" />
            </a>
          </div>
          <div className="cal-live__frame" data-reveal style={delay(100)}>
            <iframe src={calendarLinks.embed} title="AAEMS school calendar (live, from Google Calendar)" loading="lazy"></iframe>
          </div>
        </div>
      </section>

      <Cta
        eyebrow="School Office"
        title={
          <>
            We&apos;re Here <em>to Help.</em>
          </>
        }
        text="Have a question not answered here? The school office is happy to speak with you directly."
        actions={[
          { label: "Contact the Office", href: "/contact" },
          { label: "Admissions", href: "/admissions" },
        ]}
        image="hero-entrance"
        imagePosition="50% 45%"
      />
      <SiteScripts />
    </>
  );
}
