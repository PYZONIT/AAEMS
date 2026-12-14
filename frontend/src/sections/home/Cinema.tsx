import type { CSSProperties } from "react";
import Icon from "@/components/Icon";
import { Inline } from "@/components/Text";
import type { HomeContent, SiteContent } from "@/content/types";
import { picture, type ImageValue } from "@/data/images";

const clouds = [
  { src: 1, x: -1, y: -0.2, style: { left: "-22%", top: "-12%", width: "92%" } },
  { src: 2, x: 1, y: -0.3, style: { right: "-24%", top: "-8%", width: "96%" } },
  { src: 3, x: -1, y: 0.25, style: { left: "-28%", top: "30%", width: "100%" } },
  { src: 1, x: 1, y: 0.3, style: { right: "-26%", top: "34%", width: "98%" } },
  { src: 2, x: -0.4, y: 1, style: { left: "4%", top: "52%", width: "110%" } },
  { src: 3, x: 0.3, y: -1, style: { left: "-6%", top: "-34%", width: "118%" } },
];

/**
 * The opening scene. The school's name hangs in cloud; as the visitor scrolls, the
 * cloud parts over the wide aerial photograph, the view moves in on the campus and
 * the headline arrives. The scroll choreography is in lib/site.js (sectionEffects.cinema);
 * without motion this is a still: the campus photograph with the headline over it.
 * The words and photographs are edited under Website pages → Home page → Opening scene; the IB logo and
 * its line stay as the IB supplies them, and the candidacy status comes from Site-wide details.
 */

/* "Akkalkuwa · Maharashtra": the dot keeps its non-breaking spaces */
const dots = (text: string) => text.replace(/ · /g, " \u00a0·\u00a0 ");

/* The stylesheet places each photograph (cinema.css); an editor's own focus point overrides it */
const focus = (image: ImageValue, cssDefault: string): CSSProperties | undefined =>
  image.position && image.position !== cssDefault ? { objectPosition: image.position } : undefined;

export default function Cinema({ c, candidacy }: { c: HomeContent["opening"]; candidacy: SiteContent["candidacy"] }) {
  const aerial = picture(c.aerial, 1600);
  const people = picture(c.image, 1200);
  return (
    <section className="cinema" id="top" data-cinema aria-label="Welcome to Ali Allana English Medium School">
      <div className="cinema__stage">
        <div className="cinema__shot" data-cinema-wide aria-hidden="true">
          <img src={aerial.src} srcSet={aerial.srcSet} sizes="100vw" alt="" width={aerial.w} height={aerial.h} fetchPriority="high" decoding="async" style={focus(c.aerial, "50% 55%")} />
        </div>
        <div className="cinema__shot cinema__shot--near" data-cinema-near aria-hidden="true">
          <img src={aerial.src} srcSet={aerial.srcSet} sizes="100vw" alt="" width={aerial.w} height={aerial.h} decoding="async" style={focus(c.aerial, "50% 55%")} />
        </div>
        <div className="cinema__grade" data-cinema-grade aria-hidden="true"></div>

        <div className="cinema__fog" data-cinema-fog aria-hidden="true"></div>
        <div className="cinema__clouds" aria-hidden="true">
          {clouds.map((cloud, i) => (
            <img key={i} src={`/images/fx/cloud-${cloud.src}.webp`} alt="" style={cloud.style} data-cloud={`${cloud.x},${cloud.y}`} decoding="async" />
          ))}
        </div>

        <div className="cinema__name" data-cinema-name aria-hidden="true">
          <p className="cinema__name-place">{dots(c.place)}</p>
          <p className="cinema__name-big">{c.name}</p>
          <p className="cinema__name-sub">{c.name_sub}</p>
          {/* IB brand guidance: the combined "Candidacy + PYP" logo exactly as the IB supplies it,
              on a plain white panel with clear space of half the IB button; no ring, effects or rules. */}
          <div className="cinema__ib" data-ib>
            <span className="cinema__ib-logo" data-ib-logo>
              <img src="/images/ib-pyp-candidacy-640.webp" alt="IB Primary Years Programme, In Candidacy" width={640} height={172} decoding="async" />
            </span>
            <p className="cinema__ib-note" data-ib-note>{c.ib_note.replace(/ · /g, "\u00a0·\u00a0")}</p>
          </div>
        </div>

        {/* The welcome: after the flight over the campus, a light page with the people it is for */}
        <div className="cinema__welcome" data-cinema-welcome>
          <div className="cinema__copy" data-cinema-copy>
            <p className="eyebrow">{dots(c.eyebrow)}</p>
            <h1 className="cinema__title">
              <span>
                <Inline text={c.title} />
              </span>{" "}
              {c.title_2 ? (
                <span>
                  <Inline text={c.title_2} />
                </span>
              ) : null}
            </h1>
            <p className="cinema__lead">
              <Inline text={c.lead} />
            </p>
            <p className="cinema__status">
              <img src="/images/ib-in-candidacy-120.webp" alt="" width={120} height={120} decoding="async" />
              <span>
                <strong>
                  <Inline text={candidacy.title} />
                </strong>
                {candidacy.detail}
              </span>
            </p>
            <div className="cinema__actions">
              {c.actions.map((a, i) => (
                <a key={a.label + i} className={i === 0 ? "btn" : "btn btn--ghost-dark"} href={a.href} data-magnetic>
                  {a.label} <Icon name="arrow" />
                </a>
              ))}
            </div>
          </div>
          <figure className="cinema__people" data-cinema-people>
            <img src={people.src} srcSet={people.srcSet} sizes="(min-width: 900px) 50vw, 100vw" alt={people.alt} width={people.w} height={people.h} decoding="async" style={focus(c.image, "50% 40%")} />
            {c.caption ? <figcaption>{c.caption}</figcaption> : null}
          </figure>
        </div>

        <p className="cinema__scroll" data-cinema-scroll aria-hidden="true">
          <span>{c.scroll_label}</span>
          <i></i>
        </p>
      </div>
    </section>
  );
}
