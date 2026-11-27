import type { Metadata } from "next";
import { Cta, PageHero, SectionHead, delay } from "@/components/Blocks";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import EnquiryForm from "@/components/forms/EnquiryForm";
import { contact, school } from "@/data/site";

export const metadata: Metadata = {
  title: "Book a Campus Visit",
  description:
    "Arrange a visit to Ali Allana English Medium School, Akkalkuwa — meet our teachers, walk the grounds, and see the school first-hand. Visits are by arrangement with the school office.",
  alternates: { canonical: "/book-a-visit" },
  openGraph: { url: "/book-a-visit", title: "Book a Campus Visit — AAEMS" },
};

/** Only what the school itself says about visiting. */
const expect = [
  "Please call ahead so that we can arrange a time and someone to show you around.",
  "Meet our teachers, walk the grounds, and see the school first-hand.",
  "We encourage every family to visit the campus with their child before applying.",
];

export default function BookAVisitPage() {
  return (
    <>
      <PageHero
        crumb="Book a Visit"
        eyebrow="Visit AAEMS"
        title={
          <>
            Come and See It <em>for Yourself.</em>
          </>
        }
        lead="The best way to understand AAEMS is to see it. Call us to arrange a visit — meet our teachers, walk the grounds, and see the school first-hand."
        image="hero-entrance"
        imagePosition="50% 45%"
        caption="The school entrance, Akkalkuwa"
        actions={[
          { label: "Request a Visit", href: "#visit" },
          { label: `Call ${contact.phones[0].label}`, href: contact.phones[0].href, variant: "ghost" },
        ]}
      />

      {/* The request form beside what the school says about visiting */}
      <section className="section visit-book surface-forest-deep" aria-labelledby="visit-title">
        <div className="container grid-12 visit-book__grid">
          <div className="visit-book__info">
            <p className="eyebrow" data-reveal>
              Before You Come
            </p>
            <h2 id="visit-title" data-split>
              Visits Are <em>by Arrangement.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              The office will confirm a time and someone to show you around.
            </p>
            <ol className="visit-expect" data-stagger>
              {expect.map((text, i) => (
                <li key={text}>
                  <span className="numeral" aria-hidden="true">
                    {["i.", "ii.", "iii."][i]}
                  </span>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <p className="admissions__status" data-reveal>
              <span className="admissions__status-dot" aria-hidden="true"></span>
              <span>
                <strong>Admissions are closed for now.</strong> Please keep checking our website for the next academic year. You are welcome to visit the campus and meet our teachers in the meantime.
              </span>
            </p>
          </div>
          <div className="admissions__form" id="visit" data-reveal style={delay(150)}>
            <EnquiryForm defaultMode="visit" />
          </div>
        </div>
      </section>

      {/* Reaching the school */}
      <section className="section visit-find surface-ivory" aria-labelledby="find-title">
        <div className="container">
          <SectionHead
            id="find-title"
            eyebrow="Find Us"
            title={
              <>
                Our <em>Location.</em>
              </>
            }
            lead="AAEMS is in Akkalkuwa, in the Nandurbar district of Maharashtra — a quiet, green setting for focused learning."
          />
          <address className="tiles" data-stagger>
            <div className="tile">
              <Icon name="phone" />
              <h3>Phone</h3>
              <p className="tile__big">
                {contact.phones.map((phone) => (
                  <span key={phone.href}>
                    <a href={phone.href}>{phone.label}</a>
                    <br />
                  </span>
                ))}
              </p>
              <p>The quickest way to reach us is by phone.</p>
            </div>
            <div className="tile">
              <Icon name="mail" />
              <h3>Email</h3>
              <p className="tile__big">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </p>
              <p>The school office will reply as soon as it can.</p>
            </div>
            <div className="tile">
              <Icon name="pin" />
              <h3>Address</h3>
              <p className="tile__big">{school.name}</p>
              <p>{contact.addressShort}</p>
              <a className="link-arrow" href={contact.mapsUrl} target="_blank" rel="noopener">
                Open in Google Maps <Icon name="arrow" />
              </a>
            </div>
          </address>
        </div>
      </section>

      <div className="visit-band surface-ivory">
        <div className="container">
          <div className="visit-band__frame frame" data-reveal="wipe">
            <Photo name="campus-wide" sizes="92vw" position="50% 40%" parallax />
          </div>
        </div>
      </div>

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
        image="ali-allana"
        imagePosition="50% 50%"
      />
      <SiteScripts />
    </>
  );
}
