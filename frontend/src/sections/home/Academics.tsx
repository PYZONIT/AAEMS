import { Fragment, type CSSProperties } from "react";
import Photo from "@/components/Photo";
import { Inline } from "@/components/Text";
import type { HomeContent, SiteContent } from "@/content/types";
import GradePath from "@/sections/home/GradePath";

/* The two stages, in order: primary, then secondary (each has its own colours and drawing) */
const keys = ["primary", "secondary"] as const;

/** The two stages. The words and photographs are edited under Website pages → Home page → Two stages, one school. */
export default function Academics({ c, grades }: { c: HomeContent["academics"]; grades: SiteContent["grades"] }) {
  return (
    <section className="section academics surface-ivory-2" id="academics" aria-labelledby="academics-title">
      <div className="container">
        <header className="sec-head sec-head--split">
          <p className="eyebrow" data-reveal>{c.eyebrow}</p>
          <h2 id="academics-title" data-split><Inline text={c.title} /></h2>
          {c.lead ? (
            <p className="lead" data-reveal style={{ "--d": "150ms" } as CSSProperties}>
              <Inline text={c.lead} />
            </p>
          ) : null}
        </header>

        <GradePath c={grades} />

        <p className="ac-swipe" aria-hidden="true">{c.swipe_hint} <svg className="i"><use href="#i-arrow" /></svg></p>
        <div className="ac-stages">
          {c.stages.slice(0, keys.length).map((s, i) => {
            const key = keys[i];
            return (
            <article key={key} className={`ac-stage ac-stage--${key}`} data-reveal style={{ "--d": `${i * 150}ms` } as CSSProperties} aria-labelledby={`ac-${key}-title`}>
              <div className="ac-stage__media">
                <Photo name={s.image} sizes="(min-width: 900px) 45vw, 90vw" />
                <span className="ac-stage__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="ac-stage__body">
                <p className="ac-stage__meta">
                  <span>{s.grades}</span>
                  <span aria-hidden="true">·</span>
                  <span>{s.ages}</span>
                </p>
                <h3 className="ac-stage__title" id={`ac-${key}-title`}>{s.title}</h3>
                <p className="ac-stage__badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {key === "primary" ? (
                      <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5.5 5.5" /></>
                    ) : (
                      <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" /><path d="M12 6.5v13" /></>
                    )}
                  </svg>
                  <Inline text={s.badge} />
                </p>
                <p className="ac-stage__text"><Inline text={s.text} /></p>
                <p className="ac-stage__list-title">{s.list_title}</p>
                <ul className="ac-stage__list">
                  {s.list.map((item, k) => <li key={item + k}><Inline text={item} /></li>)}
                </ul>
                {s.link.label && s.link.href ? (
                  <a className="link-arrow ac-stage__cta" href={s.link.href}>
                    {s.link.label} <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg>
                  </a>
                ) : null}
              </div>
            </article>
            );
          })}
        </div>

        <aside className="ac-boarding" data-reveal aria-labelledby="boarding-title">
          <span className="ac-boarding__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 10.5 12 4l8.5 6.5" /><path d="M5.5 9v10.5h13V9" /><path d="M10 19.5v-5h4v5" />
            </svg>
          </span>
          <div className="ac-boarding__head">
            <p className="ac-boarding__meta">
              {c.boarding_meta.split(" · ").map((part, i) => (
                <Fragment key={i}>
                  {i > 0 ? <> <span aria-hidden="true">·</span> </> : null}
                  {part}
                </Fragment>
              ))}
            </p>
            <h3 id="boarding-title">{c.boarding_title}</h3>
          </div>
          <p className="ac-boarding__text"><Inline text={c.boarding_text} /></p>
          <div className="ac-boarding__links">
            {c.boarding_links.map((l, i) => (
              <a key={l.label + i} className="link-arrow" href={l.href}>{l.label} <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a>
            ))}
          </div>
        </aside>

        <p className="academics__note" data-reveal>
          <Inline text={c.note} linkClass="text-link" />
        </p>
      </div>
    </section>
  );
}
