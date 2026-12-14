import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Cta, delay } from "@/components/Blocks";
import CampusExplorer from "@/components/CampusExplorer";
import Icon, { GrowthMark } from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import { Inline } from "@/components/Text";
import { getFacilities } from "@/lib/cms";
import { contentMeta, getPage } from "@/lib/content";
import "@/styles/routes/explorer.css";
import Crumbs from "@/components/Crumbs";

/* Every word and photograph here is edited under Website pages → Explore the Campus (backend/cms/pages/campus.py);
   the spaces in the explorer are edited under Facilities. */
export function generateMetadata(): Promise<Metadata> {
  return contentMeta("campus", "/campus");
}

/* The living-campus mosaic: the first tile is the tall one, the last the wide one */
const tileSize = ["tall", "box", "box", "wide"];

export default async function CampusPage() {
  const [facilities, c] = await Promise.all([getFacilities(), getPage("campus")]);
  const { hero, living, care, cta } = c;
  return (
    <>
      {/* Hero: the aerial photograph as a "field map" with a strip of places to visit */}
      <section className="cp-hero" data-page-hero>
        <div className="container cp-hero__top">
          <div className="cp-hero__copy">
            <Crumbs current={hero.crumb} />
            <p className="eyebrow" data-intro>{hero.eyebrow}</p>
            <h1 className="cp-hero__title" data-split>
              <Inline text={hero.title} />
            </h1>
          </div>
          <div className="cp-hero__side">
            <p className="cp-hero__lead" data-intro>
              <Inline text={hero.lead} />
            </p>
            <div className="cp-hero__actions" data-intro>
              {hero.actions.map((a, i) => (
                <a key={a.href + i} className={i === 0 ? "btn" : "btn btn--ghost-dark"} href={a.href} data-magnetic>{a.label} <Icon name="arrow" /></a>
              ))}
            </div>
          </div>
        </div>

        <div className="container">
          <figure className="cp-map" data-intro-wipe>
            <Photo name={hero.image} sizes="(min-width: 1400px) 1300px, 96vw" priority />
            <figcaption className="cp-map__pin">
              <span className="cp-map__dot" aria-hidden="true" />
              <span>
                <strong>{hero.pin_title}</strong>
                {hero.pin_text}
              </span>
            </figcaption>
            <span className="cp-map__compass" aria-hidden="true">
              <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="20" cy="20" r="18" /><path d="M20 6l4 14-4 14-4-14z" fill="currentColor" fillOpacity="0.25" /><text x="20" y="5" textAnchor="middle" fontSize="5" fill="currentColor" stroke="none">N</text></svg>
            </span>
          </figure>

          <ul className="cp-places" aria-label="Places to visit on campus">
            {hero.places.map((p, i) => (
              <li key={p.href + i} style={{ "--i": i } as CSSProperties} data-intro>
                <a href={p.href}>
                  <Photo name={p.image} alt="" sizes="160px" />
                  <span>{p.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {facilities.length ? <CampusExplorer facilities={facilities} copy={c.explorer} /> : null}

      {/* Our living campus: a photo mosaic, one tile per kind of learning */}
      {living.visible ? (
        <section className="section surface-ivory cp-living" aria-labelledby="living-title">
          <div className="container">
            <div className="cp-living__head">
              <div>
                <p className="eyebrow" data-reveal>{living.eyebrow}</p>
                <h2 id="living-title" data-split>
                  <Inline text={living.title} />
                </h2>
              </div>
              <p className="lead" data-reveal style={delay(120)}>
                <Inline text={living.lead} />
              </p>
            </div>

            <div className="cp-mosaic">
              {living.tiles.map((m, i) => (
                <figure key={m.title + i} className={`cp-tile cp-tile--${tileSize[i] ?? "box"}`} data-reveal style={delay(i * 100)}>
                  <Photo name={m.image} alt="" sizes="(min-width: 900px) 40vw, 92vw" />
                  <figcaption>
                    <strong>{m.title}</strong>
                    <span>{m.text}</span>
                  </figcaption>
                </figure>
              ))}
              <div className="cp-tile cp-tile--live" data-reveal style={delay(400)}>
                <GrowthMark className="cp-tile__mark" />
                <strong>{living.live_title}</strong>
                <span>
                  <Inline text={living.live_text} />
                </span>
                {living.live_link.label && living.live_link.href ? (
                  <a className="link-arrow" href={living.live_link.href}>{living.live_link.label} <Icon name="arrow" /></a>
                ) : null}
              </div>
            </div>

            <ul className="cp-facts" aria-label="The campus at a glance">
              {living.facts.map((f, i) => (
                <li key={f.title + i} data-reveal style={delay(i * 80)}>
                  <strong>{f.title}</strong>
                  <span>{f.text}</span>
                </li>
              ))}
            </ul>
            {living.more.label && living.more.href ? (
              <a className="link-arrow cp-living__more" href={living.more.href} data-reveal>
                {living.more.label} <Icon name="arrow" />
              </a>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Care and Safety (Launch Handbook H5): published as written */}
      {care.visible ? (
        <section className="section cp-care surface-sage" id="care" aria-labelledby="care-title">
          <div className="container">
            <p className="eyebrow" data-reveal>{care.eyebrow}</p>
            <h2 id="care-title" data-split>
              <Inline text={care.title} />
            </h2>
            <p className="lead" data-reveal>
              <Inline text={care.lead} />
            </p>
            <ol className="cp-care__list">
              {care.items.map((item, i) => (
                <li key={item.title + i} data-reveal>
                  <h3>{item.title}</h3>
                  <p>
                    <Inline text={item.text} />
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <Cta eyebrow={cta.eyebrow} title={cta.title} text={cta.text} actions={cta.actions} image={cta.image} wideArch />
      <SiteScripts />
    </>
  );
}
