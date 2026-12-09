import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import type { ReactNode } from "react";
import { Cta, SectionHead, delay } from "@/components/Blocks";
import CopyButton from "@/components/CopyButton";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import ContactForm from "@/components/forms/ContactForm";
import { contact, school } from "@/data/site";

export const metadata: Metadata = pageMeta("/contact", "Contact Us", "Contact Ali Allana English Medium School in Akkalkuwa, Nandurbar district, Maharashtra: phone, WhatsApp, email, office hours and how to reach the school.");

/* Line drawings, 24×24 */
const I = {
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

/* "What can we help with?" — each topic points to the page that answers it */
const topics = [
  { icon: I.admissions, title: "Admissions", text: "The process, entrance examination and the documents to bring.", href: "/admissions", link: "See Admissions" },
  { icon: I.fees, title: "Fees", text: "Fee details for the coming academic year are available from the school office.", href: contact.phones[0].href, link: `Call ${contact.phones[0].label}` },
  { icon: I.visit, title: "Visiting the School", text: "Please call ahead so that we can arrange a time and someone to show you around.", href: "/book-a-visit", link: "Book a Campus Visit" },
  { icon: I.boarding, title: "Boarding & Hostel", text: "Boarding for Std 6–10, with separate hostels for boys and girls.", href: "/campus-life#boarding", link: "Boarding & Hostel" },
  { icon: I.calendar, title: "Term Dates & Holidays", text: "Term dates, examinations, holidays and PTMs for the year.", href: "/calendar", link: "School Calendar" },
  { icon: I.careers, title: "Working Here", text: "Open roles for teachers and staff, and how to apply.", href: "/careers", link: "Careers" },
];

export default function ContactPage() {
  return (
    <>
      {/* Hero: the headline, then three ways to reach the office in one tap */}
      <section className="ctx-hero" data-page-hero>
        <div className="container">
          <div className="ctx-hero__top">
            <div className="ctx-hero__copy">
              <nav className="crumbs" aria-label="Breadcrumb" data-intro>
                <a href="/">Home</a>
                <span aria-hidden="true">/</span>
                <span aria-current="page">Contact</span>
              </nav>
              <p className="eyebrow" data-intro>Contact Us</p>
              <h1 className="ctx-hero__title" data-split>
                We&apos;d Love to <em>Hear from You.</em>
              </h1>
            </div>
            <p className="ctx-hero__lead" data-intro>
              Whether you have a question, want to arrange a visit, or are ready to apply — the school office is here to help. The quickest way to reach us is by phone.
            </p>
          </div>

          <address className="ctx-ways">
            <div className="ctx-way ctx-way--call" data-intro>
              <span className="ctx-way__icon"><Icon name="phone" /></span>
              <p className="ctx-way__label">Call the office <span>Quickest</span></p>
              {contact.phones.map((p) => (
                <p key={p.href} className="ctx-way__value">
                  <a href={p.href}>{p.label}</a>
                  <CopyButton value={p.label.replace(/\s/g, "")} label="phone number" />
                </p>
              ))}
              <p className="ctx-way__note">{contact.officeHours}</p>
              <a className="btn btn--sm ctx-way__wa" href={contact.whatsapp.href} target="_blank" rel="noopener">
                Chat on WhatsApp <Icon name="arrow" />
              </a>
            </div>
            <div className="ctx-way" data-intro>
              <span className="ctx-way__icon"><Icon name="mail" /></span>
              <p className="ctx-way__label">Email</p>
              <p className="ctx-way__value">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
                <CopyButton value={contact.email} label="email address" />
              </p>
              <p className="ctx-way__note">The office will reply as soon as it can.</p>
            </div>
            <div className="ctx-way" data-intro>
              <span className="ctx-way__icon"><Icon name="pin" /></span>
              <p className="ctx-way__label">Visit</p>
              <p className="ctx-way__addr">
                {school.name}
                <br />
                {contact.addressLines.join(", ")}
              </p>
              <a className="link-arrow" href={contact.mapsUrl} target="_blank" rel="noopener">Directions <Icon name="arrow" /></a>
            </div>
          </address>
        </div>
      </section>

      {/* What can we help with? */}
      <section className="section surface-ivory" aria-labelledby="help-title">
        <div className="container">
          <SectionHead
            id="help-title"
            eyebrow="Before You Write"
            title={
              <>
                What Can We <em>Help With?</em>
              </>
            }
            lead="Many answers are already on this site. Pick a topic — or send us a message below."
          />
          <ul className="ctx-topics">
            {topics.map((t, i) => (
              <li key={t.title} data-reveal style={delay((i % 3) * 90)}>
                <a href={t.href}>
                  <span className="ctx-topics__icon"><G d={t.icon} /></span>
                  <strong>{t.title}</strong>
                  <span className="ctx-topics__text">{t.text}</span>
                  <span className="ctx-topics__link">{t.link} <Icon name="arrow" /></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The message form */}
      <section className="section ctx-write surface-forest-deep" id="message" aria-labelledby="write-title">
        <div className="container ctx-write__grid">
          <div className="ctx-write__info">
            <p className="eyebrow" data-reveal>Send a Message</p>
            <h2 id="write-title" data-split>
              Write to <em>the Office.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              Have a question about enrolment, curriculum, or boarding? Write to the school office and we will reply as soon as we can.
            </p>
            <figure className="ctx-write__photo" data-reveal="wipe">
              <Photo name="garden-path" sizes="(min-width: 900px) 34vw, 90vw" position="55% 50%" />
            </figure>
          </div>
          <div className="ctx-write__form" data-reveal style={delay(150)}>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="section ctx-map surface-ivory" id="location" aria-labelledby="location-title">
        <div className="container">
          <SectionHead
            id="location-title"
            eyebrow="Find Us"
            title={
              <>
                Our <em>Location.</em>
              </>
            }
            lead="AAEMS is in Akkalkuwa, in the Nandurbar district of Maharashtra — a quiet, green setting for focused learning."
          />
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
                Open in Google Maps <Icon name="arrow" />
              </a>
            </div>
          </div>
          {/* Launch Handbook H6 */}
          <div className="ctx-reach" data-reveal>
            <h3>How to reach us</h3>
            <p>The school is in Akkalkuwa, in Nandurbar district of Maharashtra, close to the Gujarat border.</p>
            <ul>
              <li><strong>By road from Gujarat:</strong> Akkalkuwa is about 120 km from Ankleshwar, a drive of about two hours.</li>
              <li><strong>By train:</strong> the nearest railway station is Nandurbar, on the Surat-Bhusawal line. From there the school is about 55 km, roughly an hour and a half by taxi or bus.</li>
              <li><strong>By bus:</strong> State transport buses of Maharashtra and Gujarat stop at Akkalkuwa bus stand, with services from Nandurbar and Surat.</li>
              <li><strong>By air:</strong> the nearest airport is Surat, about three hours by road.</li>
            </ul>
            <p>
              Please call the school office before you set out, so that someone is ready to receive you: <a href={contact.phones[0].href}>{contact.phones[0].label}</a>.
            </p>
          </div>
          </div>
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
        image="entrance-closer"
        imagePosition="50% 40%"
        wideArch
      />
      <SiteScripts />
    </>
  );
}
