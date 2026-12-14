import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { Cta, SectionHead, delay } from "@/components/Blocks";
import Gallery from "@/components/Gallery";
import Icon, { GrowthMark } from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import { Inline } from "@/components/Text";
import { getGallery } from "@/lib/cms";
import { contentMeta, getPage } from "@/lib/content";
import "@/styles/routes/campus-life.css";
import Crumbs from "@/components/Crumbs";

/* Every word and photograph here is edited under Website pages → Campus Life (backend/cms/pages/campus_life.py);
   the gallery's photographs under Gallery. */
export function generateMetadata(): Promise<Metadata> {
  return contentMeta("campus-life", "/campus-life");
}

/* Line drawings, 24×24; editors choose one per button or card */
const I: Record<string, ReactNode> = {
  target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="0.8" /></>,
  glove: <><path d="M7 11V7.5a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3V13a5 5 0 0 1-5 5h-1a4 4 0 0 1-4-4v-3Z" /><path d="M7 11h6M8 18v2.5h7V18" /></>,
  wave: <><path d="M3 9c2 0 2-1.5 4.5-1.5S10 9 12 9s2-1.5 4.5-1.5S19 9 21 9" /><path d="M3 14c2 0 2-1.5 4.5-1.5S10 14 12 14s2-1.5 4.5-1.5S19 14 21 14" /><path d="M3 19c2 0 2-1.5 4.5-1.5S10 19 12 19s2-1.5 4.5-1.5S19 19 21 19" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6 6l1.8 1.8M16.2 16.2 18 18M6 18l1.8-1.8M16.2 7.8 18 6" /></>,
  leaf: <><path d="M12 20v-8" /><path d="M12 12c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7Z" /><path d="M12 14c0-4 2.2-6.5 6.5-6.5 0 4-2.2 6.5-6.5 6.5Z" /></>,
  pulse: <path d="M3 12h4l2-4 3 8 2-4h7" />,
  book: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" /><path d="M12 6.5v13" /></>,
  home: <><path d="M3.5 10.5 12 4l8.5 6.5" /><path d="M5.5 9v10.5h13V9" /><path d="M10 19.5v-5h4v5" /></>,
  coed: <><circle cx="8" cy="7.5" r="2.5" /><circle cx="16" cy="7.5" r="2.5" /><path d="M5 20v-4.5a3 3 0 0 1 6 0V20M13 20v-4.5a3 3 0 0 1 6 0V20" /></>,
  heart: <path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10Z" />,
};
const G = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

/* The four activity cards keep their place on the page: the chips and other pages link to these ids */
const areaIds = ["sport", "technology", "farm", "wellbeing"];
const areaTones = ["green", "blue", "gold", "teal"];

export default async function CampusLifePage() {
  const [photos, c] = await Promise.all([getGallery(), getPage("campus-life")]);
  const { hero, chips, activities, boarding, spaces, gallery, cta } = c;
  return (
    <>
      {/* Hero: words on the left, a mosaic of activity photos on the right */}
      <section className="clx-hero" data-page-hero>
        <div className="container clx-hero__grid">
          <div className="clx-hero__copy">
            <Crumbs current={hero.crumb} />
            <p className="eyebrow" data-intro>{hero.eyebrow}</p>
            <h1 className="clx-hero__title" data-split>
              <Inline text={hero.title} />
            </h1>
            <p className="clx-hero__lead" data-intro>
              <Inline text={hero.lead} />
            </p>
            <div className="clx-hero__actions" data-intro>
              {hero.actions.map((a, i) => (
                <a key={a.href + i} className={i === 0 ? "btn" : "btn btn--ghost-dark"} href={a.href} data-magnetic>{a.label} <Icon name="arrow" /></a>
              ))}
            </div>
          </div>
          <div className="clx-mosaic" aria-hidden="true">
            {hero.tiles.map((m, i) => (
              <figure key={m.label + i} className="clx-mosaic__tile" style={{ "--i": i } as CSSProperties} data-intro>
                <Photo name={m.image} alt="" sizes="(min-width: 900px) 22vw, 46vw" priority={i < 2} />
                <figcaption>{m.label}</figcaption>
              </figure>
            ))}
            <GrowthMark className="clx-mosaic__mark" />
          </div>
        </div>
      </section>

      {/* The activities at a glance */}
      {chips.visible ? (
        <nav className="clx-chips" aria-label="Activities">
          <div className="container">
            <ul>
              {chips.items.map((chip, i) => (
                <li key={chip.label + i}>
                  <a href={chip.href}>
                    <span><G d={I[chip.icon]} /></span>
                    {chip.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      ) : null}

      {/* Activities: four areas as rich cards (their ids are fixed: the buttons above and other pages link to them) */}
      <section className="section surface-ivory" id="activities" aria-labelledby="activities-title">
        <div className="container">
          <SectionHead id="activities-title" eyebrow={activities.eyebrow} title={activities.title} lead={activities.lead} />
          <div className="clx-areas">
            {activities.areas.map((a, i) => (
              <article key={a.eyebrow + i} id={areaIds[i]} className={`clx-area clx-area--${areaTones[i] ?? "green"}`} data-reveal style={delay((i % 2) * 120)}>
                <div className="clx-area__photo">
                  <Photo name={a.image} alt="" sizes="(min-width: 900px) 44vw, 92vw" />
                  <span className="clx-area__badge"><G d={I[a.icon]} /></span>
                </div>
                <div className="clx-area__body">
                  <p className="clx-area__eyebrow">{String(i + 1).padStart(2, "0")} · {a.eyebrow}</p>
                  <h3>
                    <Inline text={a.title} />
                  </h3>
                  <p className="clx-area__text">
                    <Inline text={a.text} />
                  </p>
                  <ul className="clx-area__points">
                    {a.points.map((p, j) => (
                      <li key={p + j}>
                        <Inline text={p} />
                      </li>
                    ))}
                  </ul>
                  {a.link.label && a.link.href ? <a className="link-arrow" href={a.link.href}>{a.link.label} <Icon name="arrow" /></a> : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Boarding */}
      <section className="section surface-forest-deep clx-board" id="boarding" aria-labelledby="boarding-title">
        <div className="container clx-board__grid">
          <div className="clx-board__head">
            <p className="eyebrow" data-reveal>{boarding.eyebrow}</p>
            <h2 id="boarding-title" data-split>
              <Inline text={boarding.title} />
            </h2>
            <p className="lead" data-reveal>
              <Inline text={boarding.lead} />
            </p>
            <div className="cta__actions" data-reveal>
              {boarding.actions.map((a, i) => (
                <a key={a.href + i} className={i === 0 ? "btn btn--gold" : "btn btn--ghost-light"} href={a.href} data-magnetic>{a.label} <Icon name="arrow" /></a>
              ))}
            </div>
          </div>
          <div className="clx-board__cards">
            {boarding.cards.map((card, i) => (
              <div key={card.title + i} className="clx-board__card" data-reveal style={delay(i * 100)}>
                <span><G d={I[card.icon]} /></span>
                <strong>{card.title}</strong>
                <p>
                  <Inline text={card.text} />
                </p>
              </div>
            ))}
            <p className="clx-board__fees" data-reveal>
              <Inline text={boarding.fees} />
            </p>
          </div>
        </div>
      </section>

      {/* Spaces for learning → explorer */}
      {spaces.visible ? (
        <section className="section surface-ivory-2" id="spaces" aria-labelledby="spaces-title">
          <div className="container">
            <SectionHead id="spaces-title" eyebrow={spaces.eyebrow} title={spaces.title} lead={spaces.lead} />
            <ul className="clx-spaces">
              {spaces.cards.map((space, i) => (
                <li key={space.href + i} data-reveal style={delay(i * 120)}>
                  <a href={space.href}>
                    <span className="clx-spaces__photo">
                      <Photo name={space.image} sizes="(min-width: 860px) 30vw, 92vw" />
                      <span className="clx-spaces__tag">{space.tag}</span>
                    </span>
                    <span className="clx-spaces__name">
                      {space.name}
                      <Icon name="arrow" />
                    </span>
                    <span className="clx-spaces__text">
                      <Inline text={space.text} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            {spaces.more.label && spaces.more.href ? (
              <p className="arches__more" data-reveal>
                <a className="btn" href={spaces.more.href} data-magnetic>
                  {spaces.more.label} <Icon name="arrow" />
                </a>
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {photos.length ? <Gallery items={photos} eyebrow={gallery.eyebrow} title={gallery.title} allLabel={gallery.filter_all} labels={{ campus: gallery.cat_campus, aerial: gallery.cat_aerial, learning: gallery.cat_learning, sport: gallery.cat_sport, innovation: gallery.cat_innovation, farm: gallery.cat_farm }} /> : null}

      <Cta eyebrow={cta.eyebrow} title={cta.title} text={cta.text} actions={cta.actions} image={cta.image} />
      <SiteScripts />
    </>
  );
}
