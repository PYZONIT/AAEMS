import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { Cta, SectionHead, delay } from "@/components/Blocks";
import CopyButton from "@/components/CopyButton";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import { Inline } from "@/components/Text";
import ContactForm from "@/components/forms/ContactForm";
import { contentMeta, getContact, getPage, getSite } from "@/lib/content";
import "@/styles/routes/contact.css";
import Crumbs from "@/components/Crumbs";

/* Every word and photograph here is edited under Website pages → Contact Us (backend/cms/pages/contact.py);
   phone numbers, email, office hours and the address under Site-wide details. */
export function generateMetadata(): Promise<Metadata> {
  return contentMeta("contact", "/contact");
}

/* Line drawings, 24×24; editors choose one per topic card */
const I: Record<string, ReactNode> = {
  admissions: <><path d="M12 3.5 2.5 8.5 12 13.5l9.5-5L12 3.5Z" /><path d="M6 10.5V15c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5" /></>,
  fees: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6.5 9.5v5M17.5 9.5v5" /></>,
  visit: <><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  boarding: <><path d="M3.5 10.5 12 4l8.5 6.5" /><path d="M5.5 9v10.5h13V9" /><path d="M10 19.5v-5h4v5" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15" rx="1.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  careers: <><rect x="3.5" y="7.5" width="17" height="12" rx="1.5" /><path d="M9 7.5V5.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3.5 12.5h17" /></>,
};
const G = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

export default async function ContactPage() {
  const [c, contact, { school }] = await Promise.all([getPage("contact"), getContact(), getSite()]);
  const { hero, topics, message, location, cta } = c;
  const office = contact.phones[0];
  return (
    <>
      {/* Hero: the headline, then three ways to reach the office in one tap */}
      <section className="ctx-hero" data-page-hero>
        <div className="container">
          <div className="ctx-hero__top">
            <div className="ctx-hero__copy">
              <Crumbs current={hero.crumb} />
              <p className="eyebrow" data-intro>{hero.eyebrow}</p>
              <h1 className="ctx-hero__title" data-split>
                <Inline text={hero.title} />
              </h1>
            </div>
            <p className="ctx-hero__lead" data-intro>
              <Inline text={hero.lead} />
            </p>
          </div>

          <address className="ctx-ways">
            <div className="ctx-way ctx-way--call" data-intro>
              <span className="ctx-way__icon"><Icon name="phone" /></span>
              <p className="ctx-way__label">{hero.call_label} {hero.call_badge ? <span>{hero.call_badge}</span> : null}</p>
              {contact.phones.map((p) => (
                <p key={p.href} className="ctx-way__value">
                  <a href={p.href}>{p.label}</a>
                  <CopyButton value={p.label.replace(/\s/g, "")} label="phone number" copyText={hero.copy_label} copiedText={hero.copied_label} />
                </p>
              ))}
              <p className="ctx-way__note">{contact.officeHours}</p>
              <a className="btn btn--sm ctx-way__wa" href={contact.whatsapp.href} target="_blank" rel="noopener">
                {hero.whatsapp_button} <Icon name="arrow" />
              </a>
            </div>
            <div className="ctx-way" data-intro>
              <span className="ctx-way__icon"><Icon name="mail" /></span>
              <p className="ctx-way__label">{hero.email_label}</p>
              <p className="ctx-way__value">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
                <CopyButton value={contact.email} label="email address" copyText={hero.copy_label} copiedText={hero.copied_label} />
              </p>
              <p className="ctx-way__note">{hero.email_note}</p>
            </div>
            <div className="ctx-way" data-intro>
              <span className="ctx-way__icon"><Icon name="pin" /></span>
              <p className="ctx-way__label">{hero.visit_label}</p>
              <p className="ctx-way__addr">
                {school.name}
                <br />
                {contact.addressLines.join(", ")}
              </p>
              <a className="link-arrow" href={contact.mapsUrl} target="_blank" rel="noopener">{hero.directions_link} <Icon name="arrow" /></a>
            </div>
          </address>
        </div>
      </section>

      {/* What can we help with? */}
      {topics.visible ? (
        <section className="section surface-ivory" aria-labelledby="help-title">
          <div className="container">
            <SectionHead id="help-title" eyebrow={topics.eyebrow} title={topics.title} lead={topics.lead} />
            <ul className="ctx-topics">
              {topics.items.map((t, i) => {
                // A card left without a link calls the office (the Fees card)
                const link = t.link.label && t.link.href ? t.link : { href: office.href, label: `${topics.call_word} ${office.label}` };
                return (
                  <li key={t.title + i} data-reveal style={delay((i % 3) * 90)}>
                    <a href={link.href}>
                      <span className="ctx-topics__icon"><G d={I[t.icon]} /></span>
                      <strong>{t.title}</strong>
                      <span className="ctx-topics__text">{t.text}</span>
                      <span className="ctx-topics__link">{link.label} <Icon name="arrow" /></span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {/* The message form */}
      <section className="section ctx-write surface-forest-deep" id="message" aria-labelledby="write-title">
        <div className="container ctx-write__grid">
          <div className="ctx-write__info">
            <p className="eyebrow" data-reveal>{message.eyebrow}</p>
            <h2 id="write-title" data-split>
              <Inline text={message.title} />
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              <Inline text={message.lead} />
            </p>
            <figure className="ctx-write__photo" data-reveal="wipe">
              <Photo name={message.image} sizes="(min-width: 900px) 34vw, 90vw" />
            </figure>
          </div>
          <div className="ctx-write__form" data-reveal style={delay(150)}>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Location */}
      {location.visible ? (
        <section className="section ctx-map surface-ivory" id="location" aria-labelledby="location-title">
          <div className="container">
            <SectionHead id="location-title" eyebrow={location.eyebrow} title={location.title} lead={location.lead} />
            <div className="ctx-map__grid">
            <div className="ctx-map__frame" data-reveal>
              <iframe
                src={contact.mapsEmbed}
                title={`Map showing ${school.name}, Akkalkuwa`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              ></iframe>
              <div className="ctx-map__card">
                <span className="ctx-map__pin" aria-hidden="true" />
                <div>
                  <strong>{school.name}</strong>
                  <span>{contact.addressShort}</span>
                </div>
                <a className="btn" href={contact.mapsUrl} target="_blank" rel="noopener" data-magnetic>
                  {location.map_button} <Icon name="arrow" />
                </a>
              </div>
            </div>
            {/* Launch Handbook H6 */}
            <div className="ctx-reach" data-reveal>
              <h3>{location.reach_title}</h3>
              {location.reach_intro ? (
                <p>
                  <Inline text={location.reach_intro} />
                </p>
              ) : null}
              {location.reach_ways.length ? (
                <ul>
                  {location.reach_ways.map((way, i) => (
                    <li key={way + i}>
                      <Inline text={way} />
                    </li>
                  ))}
                </ul>
              ) : null}
              {location.reach_note ? (
                <p>
                  {location.reach_note.split("{phone}").map((part, k) => (
                    <Fragment key={k}>
                      {k > 0 ? <a href={office.href}>{office.label}</a> : null}
                      <Inline text={part} />
                    </Fragment>
                  ))}
                </p>
              ) : null}
            </div>
            </div>
          </div>
        </section>
      ) : null}

      {cta.visible ? <Cta eyebrow={cta.eyebrow} title={cta.title} text={cta.text} actions={cta.actions} image={cta.image} wideArch /> : null}
      <SiteScripts />
    </>
  );
}
