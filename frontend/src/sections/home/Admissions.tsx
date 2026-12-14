import { Fragment, type CSSProperties, type ReactNode } from "react";
import EnquiryForm from "@/components/forms/EnquiryForm";
import Photo from "@/components/Photo";
import { Inline } from "@/components/Text";
import type { HomeContent } from "@/content/types";
import { getAdmissionsStatus } from "@/lib/cms";
import { getContact } from "@/lib/content";

/* Line drawings (24×24) for the steps; editors choose one per step */
const icons: Record<string, ReactNode> = {
  enquire: <><path d="M4 5.5h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-4 3v-3H4A1.5 1.5 0 0 1 2.5 13V7A1.5 1.5 0 0 1 4 5.5Z" /><path d="M19 9.5h.5A1.5 1.5 0 0 1 21 11v5.5a1.5 1.5 0 0 1-1.5 1.5h-.5v2.5L15.5 18H11" /></>,
  register: <><rect x="5" y="3.5" width="14" height="17" rx="1.5" /><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4" /></>,
  exam: <><path d="M14.5 4.5 19.5 9.5 9 20H4v-5L14.5 4.5Z" /><path d="m12.5 6.5 5 5" /></>,
  documents: <><path d="M12 3.5 19 6v5.5c0 4.2-2.9 7.7-7 9-4.1-1.3-7-4.8-7-9V6l7-2.5Z" /><path d="m8.8 12 2.2 2.2 4.4-4.6" /></>,
};

/**
 * Admissions. The words and background photograph are edited under Website pages → Home page → Admissions;
 * whether admissions are open (and the notice) under Admissions settings; phones, email and address under Site-wide details.
 */
export default async function Admissions({ c }: { c: HomeContent["admissions"] }) {
  // If the office has opened admissions in the CMS, its notice replaces the "closed" message
  const [status, contact] = await Promise.all([getAdmissionsStatus(), getContact()]);
  return (
    <section className="section admissions surface-forest" id="admissions" aria-labelledby="admissions-title">
      <div className="admissions__bg" aria-hidden="true">
        <Photo name={c.image} alt="" sizes="100vw" parallax />
      </div>

      <div className="container grid-12 admissions__grid">
            <div className="admissions__info">
              <p className="eyebrow" data-reveal>{c.eyebrow}</p>
              <h2 id="admissions-title" data-split><Inline text={c.title} /></h2>

              <div className={`adm-status${status.open ? " is-open" : ""}`} data-reveal>
                <p className="adm-status__pill"><span aria-hidden="true" />{status.open ? c.open_label : c.closed_label}</p>
                <p className="adm-status__text">{status.open ? status.notice : <Inline text={c.closed_text} />}</p>
                <a className="adm-status__cta" href="#visit" data-visit>{c.visit_label} <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              </div>

              <div className="adm-process" data-reveal>
                <div className="adm-process__head">
                  <h3 className="admissions__sub">{c.process_title}</h3>
                  {c.process_text ? <p><Inline text={c.process_text} /></p> : null}
                </div>
                <ol className="adm-steps">
                  {c.steps.map((st, i) => (
                    <li key={st.title + i}>
                      <span className="adm-steps__icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{icons[st.icon]}</svg>
                      </span>
                      <div>
                        <p className="adm-steps__num">{c.step_label} {i + 1}</p>
                        <h4>{st.title}</h4>
                        <p><Inline text={st.text} /></p>
                      </div>
                    </li>
                  ))}
                </ol>
                {c.process_link.label && c.process_link.href ? (
                  <a className="link-arrow" href={c.process_link.href}>{c.process_link.label} <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
                ) : null}
              </div>

              <address className="adm-contact" data-reveal>
                {contact.phones.length ? (
                  <a href={contact.phones[0].href}><span className="adm-contact__icon"><svg className="i" aria-hidden="true"><use href="#i-phone"/></svg></span><span><small>{c.call_label}</small>{contact.phones.map((p, i) => <Fragment key={p.href}>{i > 0 ? <> <em>{c.or_word}</em> </> : null}{p.label}</Fragment>)}</span></a>
                ) : null}
                <a href={`mailto:${contact.email}`}><span className="adm-contact__icon"><svg className="i" aria-hidden="true"><use href="#i-mail"/></svg></span><span><small>{c.email_label}</small>{contact.email}</span></a>
                <a className="adm-contact__wide" href={contact.mapsUrl} target="_blank" rel="noopener"><span className="adm-contact__icon"><svg className="i" aria-hidden="true"><use href="#i-pin"/></svg></span><span><small>{c.visit_place_label}</small>{contact.addressShort}</span></a>
              </address>
            </div>

        <div className="admissions__form" id="visit" data-reveal style={{ "--d": "150ms" } as CSSProperties}>
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
