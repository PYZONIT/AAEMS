import type { CSSProperties, ReactNode } from "react";
import Photo from "@/components/Photo";
import { Inline } from "@/components/Text";
import type { HomeContent } from "@/content/types";

/* Topic labels: each activity is grouped by the area of learning it belongs to */
type Topic = "sport" | "stem" | "life" | "literacy" | "wellbeing" | "tech";
const topics: Record<Topic, { label: string; icon: ReactNode }> = {
  sport: { label: "Sport", icon: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="0.8" /></> },
  stem: { label: "STEM", icon: <><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6 6l1.8 1.8M16.2 16.2 18 18M6 18l1.8-1.8M16.2 7.8 18 6" /></> },
  life: { label: "Life skills", icon: <><path d="M12 20v-8" /><path d="M12 12c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7Z" /><path d="M12 14c0-4 2.2-6.5 6.5-6.5 0 4-2.2 6.5-6.5 6.5Z" /></> },
  literacy: { label: "Literacy", icon: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" /><path d="M12 6.5v13" /></> },
  wellbeing: { label: "Wellbeing", icon: <path d="M3 12h4l2-4 3 8 2-4h7" /> },
  tech: { label: "Technology", icon: <><rect x="3" y="4.5" width="18" height="12" rx="1.5" /><path d="M9 20h6M12 16.5V20" /></> },
};

/** The activities row. The words and photographs are edited under Website pages → Home page → Campus life. */
export default function CampusLife({ c }: { c: HomeContent["campus"] }) {
  const activities = c.activities;
  const total = String(activities.length).padStart(2, "0");
  return (
    <section className="section campus surface-forest-deep" id="campus-life" aria-labelledby="campus-title">
      <div className="campus__pin" data-hscroll>
        <div className="container">
          <header className="sec-head sec-head--split">
            <p className="eyebrow" data-reveal>{c.eyebrow}</p>
            <h2 id="campus-title" data-split><Inline text={c.title} /></h2>
            {c.lead ? <p className="lead" data-reveal style={{ "--d": "150ms" } as CSSProperties}><Inline text={c.lead} /></p> : null}
          </header>
        </div>

        <div className="hscroll">
          <span className="hscroll__ghost" aria-hidden="true" data-hscroll-ghost>{c.ghost}</span>
          <div className="hscroll__track" data-hscroll-track tabIndex={0} role="group" aria-label="Activities at AAEMS">
            {activities.map((a, i) => {
              const t = topics[a.topic];
              return (
                <article key={a.title + i} className={`hcard hcard--${a.topic}${a.wide ? " hcard--wide" : ""}`}>
                  <div className="hcard__media">
                    <Photo name={a.image} sizes="(min-width: 960px) 34vw, 82vw" />
                    <span className="hcard__num" aria-hidden="true">{String(i + 1).padStart(2, "0")} / {total}</span>
                  </div>
                  <div className="hcard__body">
                    <p className="hcard__topic">
                      <span className="hcard__topic-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{t.icon}</svg>
                      </span>
                      {c[`topic_${a.topic}`] || t.label}
                      <span className="hcard__tag">{a.tag}</span>
                    </p>
                    <h3>{a.title}</h3>
                    <p className="hcard__text"><Inline text={a.text} /></p>
                  </div>
                </article>
              );
            })}
            <div className="hcard hcard--end">
              {c.end_text ? <p><Inline text={c.end_text} /></p> : null}
              {c.end_button.label && c.end_button.href ? (
                <a className="btn btn--gold" href={c.end_button.href} data-magnetic>{c.end_button.label} <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a>
              ) : null}
              {c.end_link.label && c.end_link.href ? (
                <a className="link-arrow" href={c.end_link.href}>{c.end_link.label} <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a>
              ) : null}
            </div>
          </div>
          <p className="hscroll__hint" aria-hidden="true">{c.swipe_hint} <svg className="i"><use href="#i-arrow" /></svg></p>
          <div className="hscroll__foot" aria-hidden="true">
            <span className="hscroll__count"><strong data-hscroll-count>01</strong> / {total}</span>
            <div className="hscroll__bar"><span data-hscroll-bar></span></div>
            <span className="hscroll__label">{c.scroll_hint}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
