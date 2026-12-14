import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { Cta, FactsBand, SectionHead, delay } from "@/components/Blocks";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import { Inline, Paragraphs } from "@/components/Text";
import WelcomeHero from "@/components/WelcomeHero";
import { contentMeta, getPage, getSite } from "@/lib/content";
import Philosophy from "@/sections/home/Philosophy";
import VisionMission from "@/sections/home/VisionMission";

/* Every word and photograph here is edited under Website pages → About AAEMS (backend/cms/pages/about.py). */
export function generateMetadata(): Promise<Metadata> {
  return contentMeta("about", "/about");
}

/* Line drawings (24×24) for the cards; editors choose one per card */
const icon: Record<string, ReactNode> = {
  integrity: <><circle cx="12" cy="12" r="8.5" /><path d="M12 5.5 14 12l-2 6.5-2-6.5 2-6.5Z" /></>,
  wisdom: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" /><path d="M12 6.5v13" /></>,
  global: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.3 2.3 3.5 5.2 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.2-3.5-8.5S9.7 5.8 12 3.5Z" /></>,
  compassion: <path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10Z" />,
  student: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7" /></>,
  excellence: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z" />,
  community: <><circle cx="8" cy="9" r="2.8" /><circle cx="16" cy="9" r="2.8" /><path d="M3 19c0-2.8 2.2-5 5-5s5 2.2 5 5" /><path d="M11 19c0-2.8 2.2-5 5-5s5 2.2 5 5" /></>,
};
const Glyph = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

export default async function AboutPage() {
  const [c, site] = await Promise.all([getPage("about"), getSite()]);
  const { hero, story, director, beliefs, convictions, leadership, cta } = c;
  return (
    <>
      <WelcomeHero
        crumb={hero.crumb}
        eyebrow={hero.eyebrow}
        title={hero.title}
        lead={hero.lead}
        image={hero.image}
        caption={hero.caption}
        actions={hero.actions}
      />

      <FactsBand items={site.facts.items} />

      {/* Who we are */}
      <section className="section story surface-ivory" id="story" aria-labelledby="story-title">
        <div className="container grid-12 story__grid">
          <div className="story__media">
            <div className="story__img-main frame" data-reveal="wipe">
              <Photo name={story.image} sizes="(min-width: 960px) 44vw, 92vw" parallax />
            </div>
            <div className="story__img-inset frame" data-reveal="wipe" style={delay(250)}>
              <Photo name={story.inset} sizes="(min-width: 960px) 24vw, 48vw" />
            </div>
            <p className="story__badge" data-reveal style={delay(400)}>
              <span className="numeral">{story.badge_small}</span> {story.badge}
            </p>
          </div>

          <div className="story__text">
            <p className="eyebrow" data-reveal>
              {story.eyebrow}
            </p>
            <h2 id="story-title" data-split>
              <Inline text={story.title} />
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              <Inline text={story.lead} />
            </p>
            <Paragraphs text={story.body} data-reveal="" style={delay(160)} />
            {story.quote ? (
              <figure className="story__quote" data-reveal style={delay(180)}>
                <blockquote>{story.quote}</blockquote>
                {story.quote_source ? <figcaption>{story.quote_source}</figcaption> : null}
              </figure>
            ) : null}
            <Paragraphs text={story.body_after} data-reveal="" style={delay(200)} />
            {story.chips.length ? (
              <ul className="chips" data-reveal style={delay(240)}>
                {story.chips.map((chip) => (
                  <li key={chip}>
                    <Inline text={chip} />
                  </li>
                ))}
              </ul>
            ) : null}
            {story.link.label && story.link.href ? (
              <a className="link-arrow" href={story.link.href} data-reveal style={delay(280)}>
                {story.link.label} <Icon name="arrow" />
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <VisionMission c={c.vision} id="vision" link={false} />

      {/* Message from the Director (Launch Handbook H4): published without a photograph for now */}
      {director.visible ? (
        <section className="section director surface-ivory" id="director" aria-labelledby="director-title">
          <div className="container director__inner">
            <p className="eyebrow" data-reveal>{director.eyebrow}</p>
            <h2 id="director-title" data-split>
              <Inline text={director.title} />
            </h2>
            <div className="director__text" data-reveal>
              {director.lead ? (
                <p className="lead">
                  <Inline text={director.lead} />
                </p>
              ) : null}
              <Paragraphs text={director.body} />
              <p className="director__sign">
                <strong>{director.name}</strong>
                {director.roles.map((role) => (
                  <span key={role}>{role}</span>
                ))}
              </p>
            </div>
          </div>
        </section>
      ) : null}

      <Philosophy c={c.philosophy} />

      {/* What we believe in */}
      <section className="section surface-ivory-2" id="beliefs" aria-labelledby="beliefs-title">
        <div className="container">
          <SectionHead id="beliefs-title" eyebrow={beliefs.eyebrow} title={beliefs.title} lead={beliefs.lead} />
          <ul className="ab-cards">
            {beliefs.cards.map((b, i) => (
              <li key={b.title + i} className="ab-card" data-reveal style={delay(i * 90)}>
                <span className="ab-card__icon"><Glyph d={icon[b.icon]} /></span>
                <span className="ab-card__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{b.title}</h3>
                <p>
                  <Inline text={b.text} />
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Three convictions */}
      {convictions.visible ? (
        <section className="section surface-sage" aria-label="Our convictions">
          <div className="container">
            <ul className="convictions convictions--cards">
              {convictions.items.map((item, i) => (
                <li key={item.title + i} data-reveal style={delay(i * 120)}>
                  <span className="numeral" aria-hidden="true">
                    {["i.", "ii.", "iii."][i]}
                  </span>
                  <h3>{item.title}</h3>
                  <p>
                    <Inline text={item.text} />
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Leadership approach */}
      <section className="section surface-forest-deep" id="leadership" aria-labelledby="leadership-title">
        <div className="container">
          <SectionHead id="leadership-title" eyebrow={leadership.eyebrow} title={leadership.title} lead={leadership.lead} />
          <ol className="ab-lead">
            {leadership.items.map((l, i) => (
              <li key={l.title + i} className="ab-lead__item" data-reveal style={{ ...delay(i * 110), "--i": i } as CSSProperties}>
                <span className="ab-lead__icon"><Glyph d={icon[l.icon]} /></span>
                <span className="ab-lead__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{l.title}</h3>
                <p>
                  <Inline text={l.text} />
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Cta eyebrow={cta.eyebrow} title={cta.title} text={cta.text} actions={cta.actions} image={cta.image} />
      <SiteScripts />
    </>
  );
}
