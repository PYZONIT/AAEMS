import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cta, SectionHead, delay } from "@/components/Blocks";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import { Inline } from "@/components/Text";
import EnquiryForm from "@/components/forms/EnquiryForm";
import { contentMeta, getContact, getPage } from "@/lib/content";
import Crumbs from "@/components/Crumbs";

/* Every word and photograph here is edited under Website pages → Book a Campus Visit (backend/cms/pages/book_a_visit.py).
   The phone numbers, email and address come from Site-wide details. */
export function generateMetadata(): Promise<Metadata> {
  return contentMeta("book-a-visit", "/book-a-visit");
}

/* Line drawings, 24×24; editors choose one per step */
const I: Record<string, ReactNode> = {
  phone: <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z" />,
  check: <><rect x="3.5" y="5" width="17" height="15" rx="1.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="m9 15 2 2 4-4" /></>,
  walk: <><circle cx="13" cy="4.5" r="2" /><path d="m9 21 3-7 3 3v4M7.5 11.5 11 8l3 2.5 3 1" /></>,
  family: <><circle cx="8" cy="6.5" r="2.5" /><circle cx="16.5" cy="9" r="2" /><path d="M4 20v-5a4 4 0 0 1 8 0v5M13.5 20v-3.5a3 3 0 0 1 6 0V20" /></>,
};
const G = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

export default async function BookAVisitPage() {
  const [c, contact] = await Promise.all([getPage("book-a-visit"), getContact()]);
  const { hero, book, places, find, cta } = c;
  const phone = contact.phones[0];
  return (
    <>
      {/* Hero: words on the left, an invitation card on the right */}
      <section className="bv-hero" data-page-hero>
        <div className="container bv-hero__grid">
          <div className="bv-hero__copy">
            <Crumbs current={hero.crumb} />
            <p className="eyebrow" data-intro>{hero.eyebrow}</p>
            <h1 className="bv-hero__title" data-split>
              <Inline text={hero.title} />
            </h1>
            <p className="bv-hero__lead" data-intro>
              <Inline text={hero.lead} />
            </p>
            <div className="bv-hero__actions" data-intro>
              <a className="btn" href={hero.action.href} data-magnetic>{hero.action.label} <Icon name="arrow" /></a>
              {phone ? (
                <a className="btn btn--ghost-dark" href={phone.href} data-magnetic>{hero.call_label} {phone.label} <Icon name="arrow" /></a>
              ) : null}
            </div>
          </div>

          <div className="bv-invite" data-intro>
            <div className="bv-invite__photo">
              <Photo name={hero.image} sizes="(min-width: 900px) 34vw, 90vw" priority />
            </div>
            <div className="bv-invite__card">
              <img className="bv-invite__emblem" src="/images/logo-emblem.svg" alt="" width={47} height={48} />
              <p className="bv-invite__kicker">{hero.kicker}</p>
              <p className="bv-invite__title">{hero.card_title}</p>
              <dl className="bv-invite__rows">
                <div><dt>{hero.where_label}</dt><dd>{contact.addressShort}</dd></div>
                <div><dt>{hero.when_label}</dt><dd>{hero.when}</dd></div>
                <div><dt>{hero.bring_label}</dt><dd>{hero.bring}</dd></div>
              </dl>
              <a className="bv-invite__rsvp" href={hero.card_link.href}>
                {hero.card_link.label} <Icon name="arrow" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* The form beside the visit, step by step */}
      <section className="section bv-book surface-forest-deep" aria-labelledby="visit-title">
        <div className="container bv-book__grid">
          <div className="bv-book__info">
            <p className="eyebrow" data-reveal>{book.eyebrow}</p>
            <h2 id="visit-title" data-split>
              <Inline text={book.title} />
            </h2>
            <ol className="bv-steps">
              {book.steps.map((s, i) => (
                <li key={s.title + i} data-reveal style={delay(i * 100)}>
                  <span className="bv-steps__icon"><G d={I[s.icon]} /></span>
                  <div>
                    <p className="bv-steps__num">{book.step_label} {i + 1}</p>
                    <h3>{s.title}</h3>
                    <p>
                      <Inline text={s.text} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            {book.status ? (
              <p className="bv-book__status" data-reveal>
                <span aria-hidden="true" />
                <span>
                  <Inline text={book.status} />
                </span>
              </p>
            ) : null}
          </div>
          <div className="admissions__form bv-book__form" id="visit" data-reveal style={delay(150)}>
            <EnquiryForm defaultMode="visit" />
          </div>
        </div>
      </section>

      {/* Places on campus */}
      {places.visible ? (
        <section className="section surface-ivory bv-places-sec" aria-labelledby="places-title">
          <div className="container">
            <SectionHead id="places-title" eyebrow={places.eyebrow} title={places.title} lead={places.lead} />
            <ul className="bv-places">
              {places.items.map((p, i) => (
                <li key={p.href + i} data-reveal style={delay(i * 80)}>
                  <a href={p.href}>
                    <Photo name={p.image} alt="" sizes="(min-width: 900px) 20vw, 50vw" />
                    <span>
                      {p.label}
                      <Icon name="arrow" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Finding the school */}
      {find.visible ? (
        <section className="section bv-find surface-ivory-2" aria-labelledby="find-title">
          <div className="container bv-find__grid">
            <figure className="bv-map" data-reveal="wipe">
              <Photo name={find.image} sizes="(min-width: 900px) 55vw, 92vw" />
              <figcaption>
                <span className="bv-map__pin" aria-hidden="true" />
                <span>
                  <strong>{find.place_name}</strong>
                  {contact.addressShort}
                </span>
                <a className="bv-map__go" href={contact.mapsUrl} target="_blank" rel="noopener">
                  {find.directions} <Icon name="arrow" />
                </a>
              </figcaption>
            </figure>
            <div className="bv-find__text">
              <p className="eyebrow" data-reveal>{find.eyebrow}</p>
              <h2 id="find-title" data-split>
                <Inline text={find.title} />
              </h2>
              <p className="lead" data-reveal>
                <Inline text={find.lead} />
              </p>
              <address className="bv-contacts">
                {phone ? (
                  <a href={phone.href} data-reveal>
                    <span className="bv-contacts__icon"><Icon name="phone" /></span>
                    <span>
                      <small>{find.phone_label}</small>
                      {contact.phones.map((p) => p.label).join(" / ")}
                    </span>
                  </a>
                ) : null}
                <a href={`mailto:${contact.email}`} data-reveal style={delay(80)}>
                  <span className="bv-contacts__icon"><Icon name="mail" /></span>
                  <span>
                    <small>{find.email_label}</small>
                    {contact.email}
                  </span>
                </a>
                <a href={contact.mapsUrl} target="_blank" rel="noopener" data-reveal style={delay(160)}>
                  <span className="bv-contacts__icon"><Icon name="pin" /></span>
                  <span>
                    <small>{find.address_label}</small>
                    {contact.addressShort}
                  </span>
                </a>
              </address>
            </div>
          </div>
        </section>
      ) : null}

      <Cta eyebrow={cta.eyebrow} title={cta.title} text={cta.text} actions={cta.actions} image={cta.image} />
      <SiteScripts />
    </>
  );
}
