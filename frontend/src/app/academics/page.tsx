import type { Metadata } from "next";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { Cta, SectionHead, delay } from "@/components/Blocks";
import Icon, { GrowthMark } from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import { Inline, Paragraphs } from "@/components/Text";
import { glyphs } from "@/data/learnerProfile";
import { contentMeta, getPage, getSite } from "@/lib/content";
import GradePath from "@/sections/home/GradePath";
import "@/styles/routes/academics.css";
import Crumbs from "@/components/Crumbs";

/* Every word and photograph here is edited under Website pages → Academics (backend/cms/pages/academics.py).
   The ten learner profile attributes come from Home page → The IB learner profile. */
export function generateMetadata(): Promise<Metadata> {
  return contentMeta("academics", "/academics");
}

/* The hero's stage links are links themselves, so the candidacy asterisk inside them is a plain mark, not a link */
function withMark(text: string) {
  return text.split("[*]").map((part, i) => (
    <Fragment key={i}>
      {i > 0 ? <span className="acx-hero__ast" aria-hidden="true">*</span> : null}
      {part}
    </Fragment>
  ));
}

/* Line drawings, 24×24; editors choose one per card */
const I = {
  question: <><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6" /><path d="M12 16.6v.1" /></>,
  web: <><circle cx="12" cy="5.5" r="2" /><circle cx="5" cy="17" r="2" /><circle cx="19" cy="17" r="2" /><path d="M11 7.3 6 15.3M13 7.3l5 8M7 17h10" /></>,
  bulb: <><path d="M9 17.5h6M10 20.5h4" /><path d="M12 3.5a6 6 0 0 0-3.6 10.8c.4.3.6.8.6 1.3v1.9h6v-1.9c0-.5.2-1 .6-1.3A6 6 0 0 0 12 3.5Z" /></>,
  hand: <><path d="M5 13.5 9 9.5l3 3 7-7" /><path d="M14 5.5h5v5" /><path d="M4 19.5h16" /></>,
  people: <><circle cx="8" cy="9" r="2.8" /><circle cx="16" cy="9" r="2.8" /><path d="M3 19c0-2.8 2.2-5 5-5s5 2.2 5 5" /><path d="M11 19c0-2.8 2.2-5 5-5s5 2.2 5 5" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  palette: <><path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.4-1.2-1.7-1.2-2.8 0-.9.7-1.5 1.6-1.5h2.3a4 4 0 0 0 4-4c0-3.9-3.8-7-8.5-7Z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7.5" r="1" /><circle cx="14.5" cy="7.5" r="1" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6 6l1.8 1.8M16.2 16.2 18 18M6 18l1.8-1.8M16.2 7.8 18 6" /></>,
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  leaf: <><path d="M12 20v-8" /><path d="M12 12c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7Z" /><path d="M12 14c0-4 2.2-6.5 6.5-6.5 0 4-2.2 6.5-6.5 6.5Z" /></>,
  spark: <path d="M12 3.5 13.8 10.2 20.5 12l-6.7 1.8L12 20.5l-1.8-6.7L3.5 12l6.7-1.8L12 3.5Z" />,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  heart: <path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10Z" />,
  book: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" /><path d="M12 6.5v13" /></>,
  exam: <><rect x="5" y="3.5" width="14" height="17" rx="1.5" /><path d="m8.5 9 1.5 1.5 3-3M8.5 15h7" /></>,
  home: <><path d="M3.5 10.5 12 4l8.5 6.5" /><path d="M5.5 9v10.5h13V9" /><path d="M10 19.5v-5h4v5" /></>,
  ball: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.4 3.8 5.2 3.8 8.5s-1.3 6.1-3.8 8.5M12 3.5C9.5 5.9 8.2 8.7 8.2 12s1.3 6.1 3.8 8.5" /></>,
  chat: <><path d="M4 5.5h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-4 3v-3H4A1.5 1.5 0 0 1 2.5 13V7A1.5 1.5 0 0 1 4 5.5Z" /><path d="M19 9.5h.5A1.5 1.5 0 0 1 21 11v5.5a1.5 1.5 0 0 1-1.5 1.5h-.5v2.5L15.5 18H11" /></>,
  coed: <><circle cx="8" cy="7.5" r="2.5" /><circle cx="16" cy="7.5" r="2.5" /><path d="M5 20v-4.5a3 3 0 0 1 6 0V20M13 20v-4.5a3 3 0 0 1 6 0V20" /></>,
};
const G = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

export default async function AcademicsPage() {
  const [{ hero, overview, primary, themes, teach, secondary, languages, profile, cta }, site, home] = await Promise.all([getPage("academics"), getSite(), getPage("home")]);
  // The ten attributes are edited once, under Home page → The IB learner profile
  const attributes = home.profile.attributes;
  return (
    <>
      {/* Hero: words on the left, a fanned "portfolio" of learning on the right */}
      <section className="acx-hero" data-page-hero>
        <div className="container acx-hero__grid">
          <div className="acx-hero__copy">
            <Crumbs current={hero.crumb} />
            <p className="eyebrow" data-intro>{hero.eyebrow}</p>
            <h1 className="acx-hero__title" data-split>
              <Inline text={hero.title} />
            </h1>
            <p className="acx-hero__lead" data-intro>
              <Inline text={hero.lead} />
            </p>
            <div className="acx-hero__stages" data-intro>
              <a href="#primary">
                <span className="acx-hero__stage-num">01</span>
                <span>
                  <strong>{hero.primary_name}</strong>
                  <span>{withMark(hero.primary_detail)}</span>
                </span>
                <Icon name="arrow" />
              </a>
              <a href="#secondary">
                <span className="acx-hero__stage-num">02</span>
                <span>
                  <strong>{hero.secondary_name}</strong>
                  {withMark(hero.secondary_detail)}
                </span>
                <Icon name="arrow" />
              </a>
            </div>
          </div>
          <div className="acx-fan" aria-hidden="true">
            {hero.cards.map((p, i) => (
              <figure key={p.label + i} className="acx-fan__card" style={{ "--i": i } as CSSProperties} data-intro>
                <Photo name={p.image} alt="" sizes="(min-width: 900px) 24vw, 60vw" priority={i === 2} />
                <figcaption>{p.label}</figcaption>
              </figure>
            ))}
            <GrowthMark className="acx-fan__mark" />
          </div>
        </div>
      </section>

      {/* Two stages, one school */}
      <section className="section acad-intro surface-ivory" id="overview" aria-labelledby="overview-title">
        <div className="container">
          <SectionHead id="overview-title" eyebrow={overview.eyebrow} title={overview.title} lead={overview.lead} />
          <GradePath c={site.grades} />
        </div>
      </section>

      {/* The Primary Years */}
      <section className="section acad-primary surface-forest-deep" id="primary" aria-labelledby="primary-title">
        <div className="container">
          <div className="acad-primary__grid">
            <div className="acad-primary__text">
              <p className="eyebrow" data-reveal>
                <span>
                  <Inline text={primary.eyebrow} />
                </span>
              </p>
              <h2 id="primary-title" data-split>
                <Inline text={primary.title} />
              </h2>
              <p className="acad-meta" data-reveal style={delay(100)}>
                {primary.grades} <span aria-hidden="true">·</span> {primary.ages}
              </p>
              <p className="lead" data-reveal style={delay(140)}>
                <Inline text={primary.lead} />
              </p>
              <Paragraphs text={primary.body} data-reveal="" style={delay(180)} />
              <img
                className="acad-primary__logo"
                src="/images/ib-pyp-candidacy-rev-640.webp"
                alt="IB Primary Years Programme – In Candidacy"
                width={640}
                height={172}
                loading="lazy"
                decoding="async"
                data-reveal
                style={delay(220)}
              />
              {primary.button.label && primary.button.href ? (
                <div data-reveal style={delay(260)}>
                  <a className="btn btn--gold" href={primary.button.href} data-magnetic>
                    {primary.button.label} <Icon name="arrow" />
                  </a>
                </div>
              ) : null}
            </div>
            <div className="acad-primary__media">
              <div className="acad-primary__frame frame" data-reveal="wipe">
                <Photo name={primary.image} sizes="(min-width: 900px) 38vw, 92vw" parallax />
              </div>
            </div>
          </div>

          {/* The four pillars as a cycle: each leads into the next, and action leads back to new questions */}
          <div className="acx-cycle">
            <p className="acx-cycle__label" data-reveal>{primary.steps_label}</p>
            <ol className="acx-cycle__list" data-stagger>
              {primary.steps.map((p, i) => (
                <li key={p.title + i} className="acx-cycle__step">
                  <span className="acx-cycle__icon"><G d={I[p.icon]} /></span>
                  <span className="acx-cycle__num">0{i + 1}</span>
                  <h3>{p.title}</h3>
                  <p>
                    <Inline text={p.text} />
                  </p>
                </li>
              ))}
            </ol>
            <p className="acx-cycle__loop" data-reveal>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 4.5v4h-4" />
              </svg>
              <Inline text={primary.loop} />
            </p>
          </div>
        </div>
      </section>

      {/* Six transdisciplinary themes */}
      {themes.visible ? (
        <section className="section acad-themes-sec surface-ivory" id="themes" aria-labelledby="themes-title">
          <div className="container">
            <SectionHead id="themes-title" eyebrow={themes.eyebrow} title={themes.title} lead={themes.lead} />
            <p className="acx-themes-hint" aria-hidden="true">{themes.hint} <Icon name="arrow" /></p>
            <ol className="acx-themes">
              {themes.items.map((t, i) => (
                <li key={t.title + i} className={`acx-theme acx-theme--${t.tone}`} data-reveal style={delay((i % 3) * 110)}>
                  <div className="acx-theme__top">
                    <span className="acx-theme__icon"><G d={I[t.icon]} /></span>
                    <span className="acx-theme__num">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3>{t.title}</h3>
                  <p>
                    <Inline text={t.text} />
                  </p>
                  {t.ask ? (
                    <p className="acx-theme__ask">
                      <span>{themes.ask_label}</span>
                      “{t.ask}”
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* How we teach */}
      {teach.visible ? (
        <section className="section acad-teach surface-sage" id="how-we-teach" aria-labelledby="teach-title">
          <div className="container">
            <SectionHead id="teach-title" eyebrow={teach.eyebrow} title={teach.title} lead={teach.lead} />
            <div className="acx-teach">
              <div className="acx-teach__media">
                <div className="acad-teach__frame frame" data-reveal="wipe">
                  <Photo name={teach.image} sizes="(min-width: 900px) 36vw, 92vw" parallax />
                </div>
              </div>
              <ul className="acx-teach__cards">
                {teach.cards.map((a, i) => (
                  <li key={a.title + i} data-reveal style={delay(i * 90)}>
                    <span className="acx-teach__icon"><G d={I[a.icon]} /></span>
                    <h3>{a.title}</h3>
                    <p>
                      <Inline text={a.text} />
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      {/* The Secondary Years */}
      <section className="section acad-secondary surface-ivory-2" id="secondary" aria-labelledby="secondary-title">
        <div className="container">
          <SectionHead id="secondary-title" eyebrow={secondary.eyebrow} title={secondary.title} lead={secondary.lead} />

          <div className="acx-sec">
            <div className="acx-sec__media">
              <div className="acx-sec__frame frame" data-reveal="wipe">
                <Photo name={secondary.image} sizes="(min-width: 900px) 46vw, 92vw" parallax />
              </div>
              <p className="acx-sec__badge" data-reveal>
                <strong>{secondary.badge_title}</strong>
                {secondary.badge_text}
              </p>
            </div>
            <div className="acx-sec__text">
              <p className="lead" data-reveal>
                <Inline text={secondary.text} />
              </p>
              <ul className="acx-tiles">
                {secondary.points.map((p, i) => (
                  <li key={p.text + i} data-reveal style={delay(i * 80)}>
                    <span><G d={I[p.icon]} /></span>
                    <Inline text={p.text} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {languages.visible ? (
            <article className="acx-across" id="languages" aria-labelledby="languages-title">
              <div className="acx-across__head">
                <p className="eyebrow" data-reveal>{languages.eyebrow}</p>
                <h3 id="languages-title" data-reveal>
                  <Inline text={languages.title} />
                </h3>
                <p data-reveal>
                  <Inline text={languages.text} />
                </p>
              </div>
              <ul className="acx-across__list">
                {languages.points.map((p, i) => (
                  <li key={p.text + i} data-reveal style={delay(i * 80)}>
                    <span><G d={I[p.icon]} /></span>
                    <Inline text={p.text} />
                  </li>
                ))}
              </ul>
            </article>
          ) : null}
        </div>
      </section>

      {/* The IB learner profile: ten attributes as a cloud of pills */}
      {profile.visible ? (
        <section className="section acad-profile surface-forest-deep" id="learner-profile" aria-labelledby="profile-title">
          <div className="container">
            <SectionHead id="profile-title" eyebrow={profile.eyebrow} title={profile.title} lead={profile.lead} />
            <ol className="acx-pills" aria-label="The ten IB learner profile attributes" data-stagger>
              {attributes.map(({ word, line, icon }) => (
                <li key={word} className="acx-pill" title={line}>
                  <span className="acx-pill__icon"><G d={glyphs[icon] ?? glyphs[word]} /></span>
                  <span className="acx-pill__word">{word}</span>
                  <span className="acx-pill__line">{line}</span>
                </li>
              ))}
            </ol>
            <p className="acad-profile__credit" data-reveal>
              IB learner profile attributes © International Baccalaureate Organization 2018
            </p>

            {profile.quote ? (
              <figure className="acad-verse" data-reveal>
                <blockquote>{profile.quote}</blockquote>
                {profile.quote_source ? <figcaption>{profile.quote_source}</figcaption> : null}
              </figure>
            ) : null}
          </div>
        </section>
      ) : null}

      <Cta eyebrow={cta.eyebrow} title={cta.title} text={cta.text} actions={cta.actions} image={cta.image} />
      <SiteScripts />
    </>
  );
}
