import type { CSSProperties } from "react";
import Photo from "@/components/Photo";
import { Inline } from "@/components/Text";
import type { AboutContent } from "@/content/types";

/** Character · Knowledge · Service: panels that open one at a time (lib/site.js, [data-trip]). Edited under About AAEMS → Our philosophy. */
export default function Philosophy({ c }: { c: AboutContent["philosophy"] }) {
  return (
    <>
        <section className="section pillars surface-ivory" id="philosophy" aria-labelledby="philosophy-title">
          <div className="container">
            <header className="sec-head sec-head--split">
              <p className="eyebrow" data-reveal>{c.eyebrow}</p>
              <h2 id="philosophy-title" data-split><Inline text={c.title} /></h2>
              {c.lead ? <p className="lead" data-reveal style={{ "--d": "150ms" } as CSSProperties}><Inline text={c.lead} /></p> : null}
            </header>

            <div className="trip" data-trip>
              {c.panels.map((panel, i) => (
                <article className={`trip__panel${i === 0 ? " is-active" : ""}`} key={panel.name + i}>
                  <div className="trip__media"><Photo name={panel.image} sizes="(min-width: 860px) 60vw, 92vw" /></div>
                  <span className="trip__num numeral" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><i className="trip__star" aria-hidden="true"></i>
                  <div className="trip__content">
                    <h3><button className="trip__toggle" type="button" aria-expanded={i === 0 ? "true" : "false"} aria-controls={`trip-${i + 1}`}><span className="trip__name">{panel.name}</span></button></h3>
                    <div className="trip__body" id={`trip-${i + 1}`}><div>
                      <p><Inline text={panel.text} /></p>
                      {panel.link.label && panel.link.href ? (
                        <a className="link-arrow" href={panel.link.href}>{panel.link.label} <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
                      ) : null}
                    </div></div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
    </>
  );
}
