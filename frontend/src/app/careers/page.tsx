import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { Editorial, SectionHead, delay } from "@/components/Blocks";
import FitCheck from "@/components/careers/FitCheck";
import RoleBoard from "@/components/careers/RoleBoard";
import Icon, { GrowthMark } from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import { Inline, Paragraphs } from "@/components/Text";
import ApplicationForm from "@/components/forms/ApplicationForm";
import { vacancies as localVacancies, vacancySections } from "@/data/careers";
import { getVacancies } from "@/lib/cms";
import { contentMeta, getContact, getPage, getSite } from "@/lib/content";
import "@/styles/routes/careers.css";
import "@/styles/routes/contact.css";
import Crumbs from "@/components/Crumbs";

/* Every word and photograph here is edited under Website pages → Careers (backend/cms/pages/careers.py).
   Open roles come from Vacancies; the careers email and office phone from Site-wide details. */
export function generateMetadata(): Promise<Metadata> {
  return contentMeta("careers", "/careers");
}

/* Line drawings, 24×24; editors choose one per card */
const I: Record<string, ReactNode> = {
  door: <><path d="M5 20.5V4.5a1 1 0 0 1 1-1h9.5a1 1 0 0 1 1 1v16" /><path d="M3 20.5h18" /><circle cx="13.5" cy="12.5" r="0.9" fill="currentColor" /></>,
  heart: <path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10Z" />,
  people: <><circle cx="8" cy="9" r="2.8" /><circle cx="16" cy="9" r="2.8" /><path d="M3 19c0-2.8 2.2-5 5-5s5 2.2 5 5" /><path d="M11 19c0-2.8 2.2-5 5-5s5 2.2 5 5" /></>,
  growth: <><path d="M5 13.5 9 9.5l3 3 7-7" /><path d="M14 5.5h5v5" /><path d="M4 19.5h16" /></>,
  leaf: <><path d="M12 20v-8" /><path d="M12 12c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7Z" /><path d="M12 14c0-4 2.2-6.5 6.5-6.5 0 4-2.2 6.5-6.5 6.5Z" /></>,
  child: <><circle cx="12" cy="6.5" r="2.5" /><path d="M8 20l1-6-2.5-2.5M16 20l-1-6 2.5-2.5M9 11h6" /></>,
  ball: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.4 3.8 5.2 3.8 8.5s-1.3 6.1-3.8 8.5M12 3.5C9.5 5.9 8.2 8.7 8.2 12s1.3 6.1 3.8 8.5" /></>,
  home: <><path d="M3.5 10.5 12 4l8.5 6.5" /><path d="M5.5 9v10.5h13V9" /><path d="M10 19.5v-5h4v5" /></>,
  mail: <><rect x="3" y="5.5" width="18" height="13" rx="1.5" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="1.5" /><path d="m16 10 5-3v10l-5-3" /></>,
  shield: <><path d="M12 3.5 19 6v5.5c0 4.2-2.9 7.7-7 9-4.1-1.3-7-4.8-7-9V6l7-2.5Z" /><path d="m8.8 12 2.2 2.2 4.4-4.6" /></>,
};
const G = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

/** A step's paragraphs, with {email} drawn as the careers email link. */
function StepText({ text, email, href }: { text: string; email: string; href: string }) {
  const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <>
      {paras.map((p, i) => (
        <p key={i}>
          {p.split("{email}").map((part, k) => (
            <Fragment key={k}>
              {k > 0 ? (
                <a className="text-link" href={href}>
                  {email}
                </a>
              ) : null}
              <Inline text={part} />
            </Fragment>
          ))}
        </p>
      ))}
    </>
  );
}

export default async function CareersPage() {
  const [c, contact, cmsVacancies, { school }] = await Promise.all([getPage("careers"), getContact(), getVacancies(), getSite()]);
  const { hero, why, commitments, honest, offer, fit, roles, apply, last } = c;
  // Open roles come from the CMS when it is connected; otherwise the list published on the official site
  const vacancies = cmsVacancies ?? localVacancies;
  const totalPosts = vacancies.reduce((sum, v) => sum + v.posts, 0);
  // Section names are edited under Website pages → Careers → Open roles; the sections themselves are fixed
  const sections = vacancySections.map((section) => ({
    ...section,
    heading: roles[`section_${section.id}`] || section.heading,
    short: roles[`section_${section.id}_short`] || section.short,
  }));
  const groups = sections.map((section) => ({ ...section, roles: vacancies.filter((v) => v.section === section.id) })).filter((group) => group.roles.length > 0);
  const applyEmail = `mailto:${contact.careersEmail}?subject=Application`;
  const year = hero.year;

  return (
    <>
      {/* Hero: an invitation from Akkalkuwa — a postcard of the campus beside the headline */}
      <section className="cr-hero" data-page-hero>
        <div className="container cr-hero__grid">
          <div className="cr-hero__copy">
            <Crumbs current={hero.crumb} />
            <p className="eyebrow" data-intro>{hero.eyebrow}</p>
            <h1 className="cr-hero__title" data-split>
              <Inline text={hero.title} />
            </h1>
            <p className="cr-hero__lead" data-intro>
              <Inline text={hero.lead} />
            </p>
            <div className="cr-hero__actions" data-intro>
              {hero.actions.map((a, i) => (
                <a key={a.href + i} className={i === 0 ? "btn" : "btn btn--ghost-dark"} href={a.href} data-magnetic>{a.label} <Icon name="arrow" /></a>
              ))}
            </div>
            <ul className="cr-hero__stats" data-intro>
              <li><strong>{totalPosts}</strong> {hero.posts_label}</li>
              <li><strong>{vacancies.length}</strong> {hero.roles_label}</li>
              <li><strong>{year}</strong> {hero.year_label}</li>
            </ul>
          </div>

          <figure className="cr-card" data-intro>
            <div className="cr-card__photo">
              <Photo name={hero.image} sizes="(min-width: 900px) 40vw, 92vw" priority />
              <span className="cr-card__stamp" aria-hidden="true">
                <GrowthMark />
                <small>{school.short}</small>
              </span>
              <span className="cr-card__postmark" aria-hidden="true">
                {hero.postmark}
                <small>{year}</small>
              </span>
            </div>
            <figcaption className="cr-card__note">
              <span className="cr-card__hello">{hero.note_greeting}</span>
              <span>{hero.note}</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Why this matters */}
      {why.visible ? (
        <section className="section careers-why surface-ivory" aria-labelledby="why-title">
          <Editorial
            id="why-title"
            eyebrow={why.eyebrow}
            title={<Inline text={why.title} />}
            aside={
              <p className="lead" data-reveal style={delay(120)}>
                <Inline text={why.lead} />
              </p>
            }
          >
            <p className="lead careers-why__open" data-reveal>
              <Inline text={why.opening} />
            </p>
            <Paragraphs text={why.body} data-reveal="" />
          </Editorial>
        </section>
      ) : null}

      {/* Three things we are here to do */}
      {commitments.visible ? (
        <section className="section surface-forest-deep" aria-labelledby="three-title">
          <div className="container">
            <SectionHead id="three-title" eyebrow={commitments.eyebrow} title={commitments.title} lead={commitments.lead} />
            <ol className="cr-commit">
              {commitments.items.map((item, i) => (
                <li key={item.title + i} data-reveal style={delay(i * 110)}>
                  <span className="cr-commit__icon"><G d={I[item.icon]} /></span>
                  <span className="cr-commit__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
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

      {/* The honest version */}
      {honest.visible ? (
        <section className="section careers-honest surface-ivory-2" aria-labelledby="honest-title">
          <div className="container careers-honest__grid">
            <div className="careers-honest__head">
              <p className="eyebrow" data-reveal>
                {honest.eyebrow}
              </p>
              <h2 id="honest-title" data-split>
                <Inline text={honest.title} />
              </h2>
              <p className="careers-honest__pull" data-reveal style={delay(120)}>
                <Inline text={honest.pull} />
              </p>
              {honest.facts.length ? (
                <ul className="cr-facts" data-reveal style={delay(160)}>
                  {honest.facts.map((fact, i) => (
                    <li key={fact + i}>
                      <Inline text={fact} />
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="careers-honest__frame frame" data-reveal="wipe">
                <Photo name={honest.image} sizes="(min-width: 960px) 38vw, 92vw" parallax />
              </div>
            </div>
            <div className="careers-honest__body">
              <p className="lead" data-reveal>
                <Inline text={honest.lead} />
              </p>
              <Paragraphs text={honest.body} data-reveal="" />
              {honest.callout ? (
                <p className="callout" data-reveal>
                  <Inline text={honest.callout} />
                </p>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* What you get */}
      {offer.visible ? (
        <section className="section careers-offer surface-sage" aria-labelledby="offer-title">
          <div className="container">
            <SectionHead id="offer-title" eyebrow={offer.eyebrow} title={offer.title} lead={offer.lead} />
            <ul className="cr-offer">
              {offer.items.map((item, i) => (
                <li key={item.head + i} data-reveal style={delay(i * 80)}>
                  <span className="cr-offer__icon"><G d={I[item.icon]} /></span>
                  <p>
                    <strong><Inline text={item.head} /></strong>
                    {item.rest ? <> <Inline text={item.rest} /></> : null}
                  </p>
                </li>
              ))}
            </ul>
            {offer.note ? (
              <p className="careers-offer__earned" data-reveal>
                <GrowthMark />
                <span><Inline text={offer.note} /></span>
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Who does well here */}
      {fit.visible ? (
        <section className="section careers-fit surface-forest" aria-labelledby="fit-title">
          <GrowthMark className="careers-fit__mark" ring />
          <div className="container careers-fit__grid">
            <div className="careers-fit__head">
              <p className="eyebrow" data-reveal>
                {fit.eyebrow}
              </p>
              <h2 id="fit-title" data-split>
                <Inline text={fit.title} />
              </h2>
              <p className="lead" data-reveal style={delay(120)}>
                <Inline text={fit.lead} />
              </p>
            </div>
            <div className="cr-fit-wrap" data-reveal>
              <FitCheck
                tests={fit.tests}
                messages={{ none: fit.message_none, some: fit.message_some, all: fit.message_all }}
                button={fit.button}
              />
            </div>
          </div>
        </section>
      ) : null}

      {/* Open roles */}
      <section className="section careers-roles surface-ivory" id="roles" aria-labelledby="roles-title">
        <div className="container">
          <SectionHead id="roles-title" eyebrow={roles.eyebrow} title={roles.title} lead={roles.lead.split("{year}").join(year)} />
          {groups.length ? (
            <>
              <div data-reveal>
                <RoleBoard groups={groups} allLabel={roles.all_label} applyLabel={roles.apply_label} postWords={[roles.post_one, roles.post_many]} />
              </div>
              <div className="careers-roles__foot" data-reveal>
                <p className="note">
                  <Inline text={roles.note} />
                </p>
                {roles.link.label && roles.link.href ? (
                  <a className="link-arrow" href={roles.link.href}>
                    {roles.link.label} <Icon name="arrow" />
                  </a>
                ) : null}
              </div>
            </>
          ) : (
            <div className="careers-roles__empty" data-reveal>
              <GrowthMark />
              <h3>{roles.empty_title}</h3>
              <p>
                <Inline text={roles.empty_text} />
              </p>
              <a className="btn" href={roles.empty_button.href} data-magnetic>
                {roles.empty_button.label} <Icon name="arrow" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* How to apply */}
      <section className="section careers-apply surface-ivory-2" id="apply" aria-labelledby="apply-title">
        <div className="container">
          <SectionHead id="apply-title" eyebrow={apply.eyebrow} title={apply.title} lead={apply.lead} />

          <ol className="careers-steps cr-steps" data-stagger>
            {apply.steps.map((step, i) => (
              <li key={step.title + i}>
                <span className="careers-steps__num" aria-hidden="true">
                  <G d={I[step.icon]} />
                  <small>{i + 1}</small>
                </span>
                <h3>{step.title}</h3>
                <StepText text={step.text} email={contact.careersEmail} href={applyEmail} />
              </li>
            ))}
          </ol>

          <div className="grid-12 careers-apply__grid">
            <div className="careers-apply__aside">
              <div className="careers-apply__frame frame" data-reveal="wipe">
                <Photo name={apply.image} sizes="(min-width: 1100px) 30vw, 60vw" parallax />
              </div>
              <div className="careers-apply__actions" data-reveal>
                <a className="btn" href={applyEmail} data-magnetic>
                  {apply.email_button} <Icon name="arrow" />
                </a>
                <a className="btn btn--ghost-dark" href={contact.phones[0].href} data-magnetic>
                  {apply.call_button} <Icon name="arrow" />
                </a>
              </div>
            </div>
            <div className="careers-apply__form" id="application" data-reveal style={delay(150)}>
              <ApplicationForm vacancies={vacancies} sections={sections} />
            </div>
          </div>
        </div>
      </section>

      {/* One last thing */}
      {last.visible ? (
        <section className="section careers-last surface-forest-deep" aria-labelledby="last-title">
          <GrowthMark className="careers-last__mark" ring />
          <div className="container careers-last__inner">
            <p className="eyebrow" data-reveal>
              {last.eyebrow}
            </p>
            <h2 id="last-title" data-split>
              <Inline text={last.title} />
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              <Inline text={last.lead} />
            </p>
            <div className="careers-last__actions" data-reveal style={delay(200)}>
              <a className="btn btn--gold" href="#apply" data-magnetic>
                {last.apply_button} <Icon name="arrow" />
              </a>
              <a className="btn btn--ghost-light" href={contact.phones[0].href} data-magnetic>
                {last.call_button} <Icon name="arrow" />
              </a>
            </div>
          </div>
        </section>
      ) : null}
      <SiteScripts />
    </>
  );
}
