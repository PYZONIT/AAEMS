import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cta, SectionHead, delay } from "@/components/Blocks";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import EnquiryForm from "@/components/forms/EnquiryForm";
import type { ImageKey } from "@/data/images";
import { contact, school } from "@/data/site";

export const metadata: Metadata = {
  title: "Book a Campus Visit",
  description:
    "Arrange a visit to Ali Allana English Medium School, Akkalkuwa — meet our teachers, walk the grounds, and see the school first-hand. Visits are by arrangement with the school office.",
  alternates: { canonical: "/book-a-visit" },
  openGraph: { url: "/book-a-visit", title: "Book a Campus Visit — AAEMS" },
};

/* Line drawings, 24×24 */
const I = {
  phone: <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z" />,
  check: <><rect x="3.5" y="5" width="17" height="15" rx="1.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="m9 15 2 2 4-4" /></>,
  walk: <><circle cx="13" cy="4.5" r="2" /><path d="m9 21 3-7 3 3v4M7.5 11.5 11 8l3 2.5 3 1" /></>,
  family: <><circle cx="8" cy="6.5" r="2.5" /><circle cx="16.5" cy="9" r="2" /><path d="M4 20v-5a4 4 0 0 1 8 0v5M13.5 20v-3.5a3 3 0 0 1 6 0V20" /></>,
};
const G = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

/** The visit in steps — only what the school itself says about visiting. */
const steps = [
  { icon: I.phone, title: "Call or request a visit", text: "Please call ahead, or send the form on this page, so that we can arrange a time." },
  { icon: I.check, title: "The office confirms", text: "The office will confirm a time and someone to show you around." },
  { icon: I.walk, title: "Come and see", text: "Meet our teachers, walk the grounds, and see the school first-hand." },
  { icon: I.family, title: "Bring your child", text: "We encourage every family to visit the campus with their child before applying." },
];

/* Places on campus — each opens in the campus explorer */
const places: { slug: string; label: string; image: ImageKey; position?: string }[] = [
  { slug: "smart-classrooms", label: "Smart Classrooms", image: "values-caring", position: "50% 25%" },
  { slug: "library-reading-room", label: "Library & Reading Room", image: "library-reading-room", position: "50% 40%" },
  { slug: "robotics-lab", label: "Robotics Lab", image: "activity-robotics" },
  { slug: "swimming-pool", label: "Swimming Pool", image: "swimming" },
  { slug: "organic-farm", label: "Organic Farm", image: "seeding" },
];

export default function BookAVisitPage() {
  return (
    <>
      {/* Hero: words on the left, an invitation card on the right */}
      <section className="bv-hero" data-page-hero>
        <div className="container bv-hero__grid">
          <div className="bv-hero__copy">
            <nav className="crumbs" aria-label="Breadcrumb" data-intro>
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Book a Visit</span>
            </nav>
            <p className="eyebrow" data-intro>Visit AAEMS</p>
            <h1 className="bv-hero__title" data-split>
              Come and See It <em>for Yourself.</em>
            </h1>
            <p className="bv-hero__lead" data-intro>
              The best way to understand AAEMS is to see it. Call us to arrange a visit — meet our teachers, walk the grounds, and see the school first-hand.
            </p>
            <div className="bv-hero__actions" data-intro>
              <a className="btn" href="#visit" data-magnetic>Request a Visit <Icon name="arrow" /></a>
              <a className="btn btn--ghost-dark" href={contact.phones[0].href} data-magnetic>Call {contact.phones[0].label} <Icon name="arrow" /></a>
            </div>
          </div>

          <div className="bv-invite" data-intro>
            <div className="bv-invite__photo">
              <Photo name="aerial-signboard" alt="The main school building" sizes="(min-width: 900px) 34vw, 90vw" position="50% 45%" priority />
            </div>
            <div className="bv-invite__card">
              <img className="bv-invite__emblem" src="/images/logo-emblem.svg" alt="" width={47} height={48} />
              <p className="bv-invite__kicker">You are invited</p>
              <p className="bv-invite__title">A visit to {school.name}</p>
              <dl className="bv-invite__rows">
                <div><dt>Where</dt><dd>{contact.addressShort}</dd></div>
                <div><dt>When</dt><dd>By arrangement with the office</dd></div>
                <div><dt>Bring</dt><dd>Your child, and your questions</dd></div>
              </dl>
              <a className="bv-invite__rsvp" href="#visit">
                Request a time <Icon name="arrow" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* The form beside the visit, step by step */}
      <section className="section bv-book surface-forest-deep" aria-labelledby="visit-title">
        <div className="container bv-book__grid">
          <div className="bv-book__info">
            <p className="eyebrow" data-reveal>Before You Come</p>
            <h2 id="visit-title" data-split>
              Visits Are <em>by Arrangement.</em>
            </h2>
            <ol className="bv-steps">
              {steps.map((s, i) => (
                <li key={s.title} data-reveal style={delay(i * 100)}>
                  <span className="bv-steps__icon"><G d={s.icon} /></span>
                  <div>
                    <p className="bv-steps__num">Step {i + 1}</p>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="bv-book__status" data-reveal>
              <span aria-hidden="true" />
              <span>
                <strong>Admissions are closed for now.</strong> You are welcome to visit the campus and meet our teachers in the meantime.
              </span>
            </p>
          </div>
          <div className="admissions__form bv-book__form" id="visit" data-reveal style={delay(150)}>
            <EnquiryForm defaultMode="visit" />
          </div>
        </div>
      </section>

      {/* Places on campus */}
      <section className="section surface-ivory bv-places-sec" aria-labelledby="places-title">
        <div className="container">
          <SectionHead
            id="places-title"
            eyebrow="On Campus"
            title={
              <>
                A Few Places <em>to See.</em>
              </>
            }
            lead="Can't visit yet? Step inside these places in the campus explorer."
          />
          <ul className="bv-places">
            {places.map((p, i) => (
              <li key={p.slug} data-reveal style={delay(i * 80)}>
                <a href={`/campus#${p.slug}`}>
                  <Photo name={p.image} alt="" sizes="(min-width: 900px) 20vw, 50vw" position={p.position} />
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

      {/* Finding the school */}
      <section className="section bv-find surface-ivory-2" aria-labelledby="find-title">
        <div className="container bv-find__grid">
          <figure className="bv-map" data-reveal="wipe">
            <Photo name="drone-campus" sizes="(min-width: 900px) 55vw, 92vw" position="45% 45%" />
            <figcaption>
              <span className="bv-map__pin" aria-hidden="true" />
              <span>
                <strong>{school.name}</strong>
                {contact.addressShort}
              </span>
              <a className="bv-map__go" href={contact.mapsUrl} target="_blank" rel="noopener">
                Directions <Icon name="arrow" />
              </a>
            </figcaption>
          </figure>
          <div className="bv-find__text">
            <p className="eyebrow" data-reveal>Find Us</p>
            <h2 id="find-title" data-split>
              Our <em>Location.</em>
            </h2>
            <p className="lead" data-reveal>AAEMS is in Akkalkuwa, in the Nandurbar district of Maharashtra — a quiet, green setting for focused learning.</p>
            <address className="bv-contacts">
              <a href={contact.phones[0].href} data-reveal>
                <span className="bv-contacts__icon"><Icon name="phone" /></span>
                <span>
                  <small>Phone · the quickest way to reach us</small>
                  {contact.phones.map((p) => p.label).join(" / ")}
                </span>
              </a>
              <a href={`mailto:${contact.email}`} data-reveal style={delay(80)}>
                <span className="bv-contacts__icon"><Icon name="mail" /></span>
                <span>
                  <small>Email · the office will reply as soon as it can</small>
                  {contact.email}
                </span>
              </a>
              <a href={contact.mapsUrl} target="_blank" rel="noopener" data-reveal style={delay(160)}>
                <span className="bv-contacts__icon"><Icon name="pin" /></span>
                <span>
                  <small>Address · open in Google Maps</small>
                  {contact.addressShort}
                </span>
              </a>
            </address>
          </div>
        </div>
      </section>

      <Cta
        eyebrow="Join Our Community"
        title={
          <>
            Walk Through <em>Its Gates.</em>
          </>
        }
        text="The best way to understand AAEMS is to walk through its gates, meet its people, and feel the energy of its campus. We welcome you."
        actions={[
          { label: "Explore the Campus", href: "/campus" },
          { label: "Admissions", href: "/admissions" },
        ]}
        image="front-drive"
        imagePosition="50% 50%"
      />
      <SiteScripts />
    </>
  );
}
