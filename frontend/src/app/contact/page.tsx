import type { Metadata } from "next";
import { Cta, PageHero, Rows, SectionHead, delay } from "@/components/Blocks";
import Icon from "@/components/Icon";
import SiteScripts from "@/components/SiteScripts";
import ContactForm from "@/components/forms/ContactForm";
import { contact, school } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Ali Allana English Medium School, Akkalkuwa, Dist. Nandurbar, Maharashtra — phone, email and how to arrange a visit.",
  alternates: { canonical: "/contact" },
  openGraph: { url: "/contact", title: "Contact Us — AAEMS" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        crumb="Contact"
        eyebrow="Contact Us"
        title={
          <>
            We&apos;d Love to <em>Hear from You.</em>
          </>
        }
        lead="Whether you have a question, want to arrange a visit, or are ready to apply — the school office is here to help."
        image="hero-3"
        imagePosition="68% 50%"
        caption="A tree-lined walk beside the school lawn"
        actions={[
          { label: "Send Us a Message", href: "#message" },
          { label: `Call ${contact.phones[0].label}`, href: contact.phones[0].href, variant: "ghost" },
        ]}
      />

      {/* Contact details beside the message form */}
      <section className="section contact-touch surface-sage" aria-labelledby="touch-title">
        <div className="container grid-12 contact-touch__grid">
          <div className="contact-touch__info">
            <p className="eyebrow" data-reveal>
              Contact Information
            </p>
            <h2 id="touch-title" data-split>
              Get in <em>Touch.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              The quickest way to reach us is by phone. You can also email us, and the school office will reply as soon as it can.
            </p>

            <address className="contact-tiles" data-stagger>
              <div className="contact-tile">
                <Icon name="pin" />
                <h3>Address</h3>
                <p className="contact-tile__big">{school.name}</p>
                <p>
                  {contact.addressLines.map((line) => (
                    <span key={line}>
                      {line}
                      <br />
                    </span>
                  ))}
                </p>
              </div>
              <div className="contact-tile">
                <Icon name="phone" />
                <h3>Phone</h3>
                <p className="contact-tile__big">
                  {contact.phones.map((phone) => (
                    <span key={phone.href}>
                      <a href={phone.href}>{phone.label}</a>
                      <br />
                    </span>
                  ))}
                </p>
              </div>
              <div className="contact-tile">
                <Icon name="mail" />
                <h3>Email</h3>
                <p className="contact-tile__big">
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </p>
              </div>
              <div className="contact-tile">
                <Icon name="calendar" />
                <h3>Visiting the School</h3>
                <p>Please call ahead so that we can arrange a time and someone to show you around.</p>
              </div>
            </address>
          </div>

          <div className="contact-touch__form" id="message" data-reveal style={delay(150)}>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="section contact-map surface-ivory" id="location" aria-labelledby="location-title">
        <div className="container grid-12 contact-map__grid">
          <div className="contact-map__text">
            <p className="eyebrow" data-reveal>
              Find Us
            </p>
            <h2 id="location-title" data-split>
              Our <em>Location.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              AAEMS is in Akkalkuwa, in the Nandurbar district of Maharashtra — a quiet, green setting for focused learning.
            </p>
            <address className="contact-map__address" data-reveal style={delay(180)}>
              <Icon name="pin" />
              <div>
                <h3>{school.name}</h3>
                <p>{contact.addressShort}</p>
              </div>
            </address>
            <div data-reveal style={delay(240)}>
              <a className="btn" href={contact.mapsUrl} target="_blank" rel="noopener" data-magnetic>
                Open in Google Maps <Icon name="arrow" />
              </a>
            </div>
          </div>
          <div className="contact-map__frame" data-reveal style={delay(100)}>
            <iframe
              src={contact.mapsEmbed}
              title={`Map showing ${school.name}, Akkalkuwa`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      </section>

      {/* Other ways to connect */}
      <section className="section surface-forest-deep" aria-labelledby="connect-title">
        <div className="container">
          <SectionHead
            id="connect-title"
            eyebrow="Other Ways to Connect"
            title={
              <>
                We&apos;re Here <em>to Help.</em>
              </>
            }
          />
          <Rows
            as="ul"
            items={[
              {
                title: "Book a Campus Tour",
                text: (
                  <>
                    <p>The best way to understand AAEMS is to see it. Call us to arrange a visit — meet our teachers, walk the grounds, and see the school first-hand.</p>
                    <p className="contact-row-links">
                      <a className="link-arrow" href={contact.phones[0].href}>
                        Call {contact.phones[0].label} <Icon name="arrow" />
                      </a>
                      <a className="link-arrow" href="/book-a-visit">
                        Book a Campus Visit <Icon name="arrow" />
                      </a>
                    </p>
                  </>
                ),
              },
              {
                title: "Fees & Admissions",
                text: (
                  <>
                    <p>The admissions process, entrance examination, and required documents are set out on our Admissions page. For fee details, please contact the school office.</p>
                    <p className="contact-row-links">
                      <a className="link-arrow" href="/admissions">
                        See Admissions <Icon name="arrow" />
                      </a>
                    </p>
                  </>
                ),
              },
              {
                title: "Email the Office",
                text: (
                  <>
                    <p>Have a question about enrolment, curriculum, or boarding? Write to the school office and we will reply as soon as we can.</p>
                    <p className="contact-row-links">
                      <a className="link-arrow" href={`mailto:${contact.email}`}>
                        {contact.email} <Icon name="arrow" />
                      </a>
                    </p>
                  </>
                ),
              },
            ]}
          />
        </div>
      </section>

      <Cta
        eyebrow="Ready to Begin?"
        title={
          <>
            Take the First Step <em>Toward AAEMS.</em>
          </>
        }
        text="Every great journey begins with a single step. Whether you're exploring or ready to apply — we're here for you."
        actions={[
          { label: "Admissions", href: "/admissions" },
          { label: "Learn About AAEMS", href: "/about" },
        ]}
        image="hero-entrance"
        imagePosition="50% 45%"
      />
      <SiteScripts />
    </>
  );
}
