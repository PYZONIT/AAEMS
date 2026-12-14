import type { Metadata } from "next";
import { Fragment, cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { Ast, Cta, Editorial, Faq, SectionHead, delay } from "@/components/Blocks";
import DocChecklist from "@/components/DocChecklist";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import { Inline, inline } from "@/components/Text";
import EnquiryForm from "@/components/forms/EnquiryForm";
import { getAdmissionsStatus, getFaqs } from "@/lib/cms";
import { contentMeta, getContact, getPage, type Contact } from "@/lib/content";
import "@/styles/routes/admissions.css";
import Crumbs from "@/components/Crumbs";

/* Every word and photograph here is edited under Website pages → Admissions (backend/cms/pages/admissions.py).
   Open/closed and the notice are under Site settings; the questions are under FAQs. */
export function generateMetadata(): Promise<Metadata> {
  return contentMeta("admissions", "/admissions");
}

/* Line drawings, 24×24; editors choose one per card and step */
const I: Record<string, ReactNode> = {
  heart: <path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10Z" />,
  search: <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5.5 5.5" /></>,
  leaf: <><path d="M12 20v-8" /><path d="M12 12c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7Z" /><path d="M12 14c0-4 2.2-6.5 6.5-6.5 0 4-2.2 6.5-6.5 6.5Z" /></>,
  teacher: <><circle cx="9" cy="7.5" r="3" /><path d="M3.5 20c0-3.3 2.5-6 5.5-6s5.5 2.7 5.5 6" /><path d="M14 5h6.5v8H16" /></>,
  chat: <><path d="M4 5.5h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-4 3v-3H4A1.5 1.5 0 0 1 2.5 13V7A1.5 1.5 0 0 1 4 5.5Z" /><path d="M19 9.5h.5A1.5 1.5 0 0 1 21 11v5.5a1.5 1.5 0 0 1-1.5 1.5h-.5v2.5L15.5 18H11" /></>,
  form: <><rect x="5" y="3.5" width="14" height="17" rx="1.5" /><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4" /></>,
  pencil: <><path d="M14.5 4.5 19.5 9.5 9 20H4v-5L14.5 4.5Z" /><path d="m12.5 6.5 5 5" /></>,
  shield: <><path d="M12 3.5 19 6v5.5c0 4.2-2.9 7.7-7 9-4.1-1.3-7-4.8-7-9V6l7-2.5Z" /><path d="m8.8 12 2.2 2.2 4.4-4.6" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>,
  home: <><path d="M3.5 10.5 12 4l8.5 6.5" /><path d="M5.5 9v10.5h13V9" /><path d="M10 19.5v-5h4v5" /></>,
};
const G = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

/** CMS text whose links are drawn as underlined text links. */
function linked(text: string, key = "") {
  return inline(text, key).map((node) =>
    isValidElement(node) && node.type === "a" ? cloneElement(node as ReactElement<{ className?: string }>, { className: "text-link" }) : node,
  );
}

/** CMS text with {phone} and {email} replaced by the school's first phone number and email, as links. */
function withContact(text: string, contact: Contact) {
  const phone = contact.phones[0];
  return text.split(/(\{phone\}|\{email\})/).map((part, i) => {
    if (part === "{phone}") return phone ? <a key={i} className="text-link" href={phone.href}>{phone.label}</a> : null;
    if (part === "{email}") return <a key={i} className="text-link" href={`mailto:${contact.email}`}>{contact.email}</a>;
    return <Fragment key={i}>{linked(part, `${i}-`)}</Fragment>;
  });
}

/* The questions as published, shown only when the CMS cannot be reached */
const fallbackFaqs: { question: string; answer: ReactNode }[] = [
  {
    question: "Is AAEMS an IB World School?",
    answer: (
      <p>
        Not yet. AAEMS is a Candidate School
        <Ast /> for the IB Primary Years Programme and is pursuing authorization as an IB World School. During candidacy, the PYP is not being offered under authorized status: it is being implemented in our primary grades (1–5) only on a trial basis, as a candidate school. Candidate status gives no guarantee that authorization will be granted. Our secondary grades (6–10) follow the Maharashtra State Board.
      </p>
    ),
  },
  {
    question: "What is the medium of instruction?",
    answer: "English is the medium of instruction at AAEMS. Hindi and Marathi are also taught, and Urdu is offered as an optional additional language.",
  },
  {
    question: "Is AAEMS a boarding school?",
    answer:
      "AAEMS has both day scholars and boarders. Boarding is available for Std 6–10, with separate hostels for boys and girls, structured daily routines, and pastoral care. Students in Grades 1–5 attend as day scholars.",
  },
  {
    question: "What documents are required at admission?",
    answer:
      "At admission, please bring: the student's birth certificate, previous report card, transfer certificate, the student's Aadhaar card, the parents' Aadhaar cards, address proof, and four photographs.",
  },
  {
    question: "Is the school co-educational?",
    answer: "Yes. AAEMS is co-educational in all grades, and every student is treated with equal dignity and given equal opportunity to thrive.",
  },
  {
    question: "How can I arrange a campus visit?",
    answer: "Call or email the school office and we will arrange a time. We encourage every family to visit before applying.",
  },
];

export default async function AdmissionsPage() {
  // The office can open or close admissions in the CMS; otherwise the published notice is shown
  const [c, contact, admissionsStatus, faqRows] = await Promise.all([getPage("admissions"), getContact(), getAdmissionsStatus(), getFaqs("admissions")]);
  const { hero, reasons, process, guide, entry, documents, fees, faq, enquire, cta } = c;
  /** "Admissions are closed for now." + the rest of the notice. */
  const [statusHead, ...statusRest] = admissionsStatus.notice.split(". ");
  const statusLabel = admissionsStatus.open ? hero.open_label : hero.closed_label;
  const faqs = faqRows ? faqRows.map((f) => ({ question: f.question, answer: f.answer })) : fallbackFaqs;
  return (
    <>
      {/* Hero: the welcome on the left, an "admissions pass" with the live status on the right */}
      <section className="adx-hero" data-page-hero>
        <div className="container adx-hero__grid">
          <div className="adx-hero__copy">
            <Crumbs current={hero.crumb} />
            <p className="eyebrow" data-intro>{hero.eyebrow}</p>
            <h1 className="adx-hero__title" data-split>
              <Inline text={hero.title} />
            </h1>
            <p className="adx-hero__lead" data-intro>
              <Inline text={hero.lead} />
            </p>
            {hero.actions.length ? (
              <div className="adx-hero__actions" data-intro>
                {hero.actions.map((a, i) => (
                  <a key={a.href + a.label} className={i === 0 ? "btn" : "btn btn--ghost-dark"} href={a.href} data-magnetic>
                    {a.label} <Icon name="arrow" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <aside className={`adx-pass${admissionsStatus.open ? " is-open" : ""}`} aria-labelledby="adm-status-title" data-intro>
            <div className="adx-pass__photo">
              <Photo name={hero.image} alt="" sizes="(min-width: 900px) 30vw, 90vw" priority />
              <span className="adx-pass__stamp">{statusLabel}</span>
            </div>
            <div className="adx-pass__body">
              <p className="adx-pass__label" id="adm-status-title">
                <span className="adx-pass__dot" aria-hidden="true" />
                {hero.status_title}
              </p>
              <p className="adx-pass__text">
                <strong>{statusHead}.</strong> {statusRest.join(". ")}
              </p>
              <dl className="adx-pass__rows">
                {entry.stages.map((row, i) => (
                  <div key={row.name + i}>
                    <dt>{row.name}</dt>
                    <dd>{row.grades}</dd>
                    <dd className={`pill${admissionsStatus.open ? " pill--open" : ""}`}>{statusLabel}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="adx-pass__tear" aria-hidden="true" />
            <a className="adx-pass__foot" href={hero.card_link.href}>
              {hero.card_link.label} <Icon name="arrow" />
            </a>
          </aside>
        </div>
      </section>

      {/* What makes us different: four icon cards */}
      {reasons.visible ? (
        <section className="section surface-ivory" aria-labelledby="different-title">
          <div className="container">
            <SectionHead id="different-title" eyebrow={reasons.eyebrow} title={reasons.title} lead={reasons.lead} />
            <ul className="adx-reasons">
              {reasons.cards.map((r, i) => (
                <li key={r.title + i} data-reveal style={i ? delay(i * 90) : undefined}>
                  <span className="adx-reasons__icon"><G d={I[r.icon]} /></span>
                  <h3>{r.title}</h3>
                  <p>
                    <Inline text={r.text} />
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* The four steps as a road, left to right */}
      {process.visible ? (
        <section className="section adx-process surface-forest-deep" id="process" aria-labelledby="process-title">
          <div className="container">
            <SectionHead
              id="process-title"
              eyebrow={process.eyebrow}
              title={process.title}
              lead={
                <>
                  <strong>{statusHead}.</strong> <Inline text={process.lead} />
                </>
              }
            />
            <ol className="adx-road">
              {process.steps.map((step, i) => (
                <li key={step.title + i} className="adx-road__step" data-reveal style={{ ...delay(i * 120), "--i": i } as CSSProperties}>
                  <span className="adx-road__icon"><G d={I[step.icon]} /></span>
                  <p className="adx-road__count">{process.step_label} {i + 1} <span aria-hidden="true">/ {process.steps.length}</span></p>
                  <h3>{step.title}</h3>
                  <p>
                    <Inline text={step.text} />
                  </p>
                  {step.link.label && step.link.href ? (
                    <a className="link-arrow" href={step.link.href}>{step.link.label} <Icon name="arrow" /></a>
                  ) : null}
                </li>
              ))}
            </ol>
            {process.note ? (
              <p className="adx-process__note" data-reveal>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="1.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
                <Inline text={process.note} />
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Age and the entrance examination (Launch Handbook H3): published as written */}
      {guide.visible ? (
        <section className="section adx-guide surface-ivory" id="age-and-assessment" aria-labelledby="guide-title">
          <div className="container adx-guide__inner">
            <p className="eyebrow" data-reveal>{guide.eyebrow}</p>
            <h2 id="guide-title" data-split>
              <Inline text={guide.title} />
            </h2>
            <p className="lead" data-reveal>
              <Inline text={guide.lead} />
            </p>
            <div className="adx-guide__cols">
              <div data-reveal>
                <h3>{guide.age_title}</h3>
                <ul>
                  {guide.age_points.map((point, i) => (
                    <li key={point + i}>
                      <Inline text={point} />
                    </li>
                  ))}
                </ul>
                <h3>{guide.docs_title}</h3>
                <p>
                  <Inline text={guide.docs_text} />
                </p>
              </div>
              <div data-reveal>
                <h3>{guide.exam_title}</h3>
                <p>
                  <Inline text={guide.exam_text} />
                </p>
                <ul>
                  {guide.exam_points.map((point, i) => (
                    <li key={point + i}>
                      <Inline text={point} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Grades and entry points: two stage cards */}
      <section className="section surface-ivory" id="entry" aria-labelledby="entry-title">
        <div className="container">
          <SectionHead id="entry-title" eyebrow={entry.eyebrow} title={entry.title} lead={entry.lead} />
          <div className="adx-stages">
            {entry.stages.map((row, i) => (
              <article key={row.title + i} className={`adx-stage adx-stage--${i === 0 ? "primary" : "secondary"}`} data-reveal style={delay(i * 120)}>
                <div className="adx-stage__photo">
                  <Photo name={row.image} alt="" sizes="(min-width: 900px) 20vw, 40vw" />
                </div>
                <div className="adx-stage__body">
                  <p className="adx-stage__grades">{row.grades}</p>
                  <h3>{row.title}</h3>
                  <p className="adx-stage__curr">
                    <Inline text={row.curriculum} />
                  </p>
                  <p className="adx-stage__meta">
                    <span>{row.who}</span>
                    <span className={`pill${admissionsStatus.open ? " pill--open" : ""}`}>{statusLabel}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
          {entry.note ? (
            <p className="note adm-entry__note" data-reveal>
              {linked(entry.note)}
            </p>
          ) : null}
        </div>
      </section>

      {/* Documents: a checklist families can tick off */}
      {documents.visible ? (
        <section className="section adx-docs surface-sage" id="documents" aria-labelledby="documents-title">
          <div className="container adx-docs__grid">
            <div className="adx-docs__text">
              <p className="eyebrow" data-reveal>{documents.eyebrow}</p>
              <h2 id="documents-title" data-split>
                <Inline text={documents.title} />
              </h2>
              <p className="lead" data-reveal style={delay(120)}>
                <Inline text={documents.lead} />
              </p>
            </div>
            <div data-reveal style={delay(150)}>
              <DocChecklist items={documents.items} readyWord={documents.ready_word} ofWord={documents.of_word} clearLabel={documents.clear_label} doneMessage={documents.done_message} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Fees & boarding: two cards */}
      {fees.visible ? (
        <section className="section surface-ivory" id="fees" aria-labelledby="fees-title">
          <div className="container">
            <SectionHead id="fees-title" eyebrow={fees.eyebrow} title={fees.title} lead={fees.lead ? <>{withContact(fees.lead, contact)}</> : undefined} />
            <div className="adx-fees">
              <div className="adx-fee" data-reveal>
                <span className="adx-fee__icon"><G d={I.sun} /></span>
                <h3>{fees.day_title}</h3>
                <p className="adx-fee__what">{fees.day_what}</p>
                <p>
                  <Inline text={fees.day_text} />
                </p>
              </div>
              <div className="adx-fee adx-fee--board" data-reveal style={delay(120)}>
                <span className="adx-fee__icon"><G d={I.home} /></span>
                <h3>{fees.board_title}</h3>
                <p className="adx-fee__what">{fees.board_what}</p>
                <p>
                  <Inline text={fees.board_text} />
                </p>
                {fees.board_link.label && fees.board_link.href ? (
                  <a className="link-arrow" href={fees.board_link.href}>{fees.board_link.label} <Icon name="arrow" /></a>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Questions */}
      {faq.visible && faqs.length ? (
        <section className="section surface-ivory-2" id="faqs" aria-labelledby="faq-title">
          <Editorial
            id="faq-title"
            eyebrow={faq.eyebrow}
            title={faq.title}
            aside={
              <>
                {faq.lead ? (
                  <p className="lead" data-reveal style={delay(120)}>
                    <Inline text={faq.lead} />
                  </p>
                ) : null}
                {faq.link.label && faq.link.href ? (
                  <a className="link-arrow" href={faq.link.href} data-reveal style={delay(180)}>
                    {faq.link.label} <Icon name="arrow" />
                  </a>
                ) : null}
              </>
            }
          >
            <Faq items={faqs} />
          </Editorial>
        </section>
      ) : null}

      {/* Enquiry */}
      <section className="section adm-enquire surface-forest-deep" id="enquire" aria-labelledby="enquire-title">
        <div className="container grid-12 adm-enquire__grid">
          <div className="adm-enquire__info">
            <p className="eyebrow" data-reveal>
              {enquire.eyebrow}
            </p>
            <h2 id="enquire-title" data-split>
              <Inline text={enquire.title} />
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              <Inline text={enquire.lead} />
            </p>
            <p className="admissions__status" data-reveal style={delay(180)}>
              <span className="admissions__status-dot" aria-hidden="true"></span>
              <span>
                <strong>{statusHead}.</strong> {statusRest.join(". ")}
              </span>
            </p>
            {enquire.link.label && enquire.link.href ? (
              <a className="link-arrow" href={enquire.link.href} data-reveal style={delay(240)}>
                {enquire.link.label} <Icon name="arrow" />
              </a>
            ) : null}
          </div>
          <div className="admissions__form" id="visit" data-reveal style={delay(150)}>
            <EnquiryForm />
          </div>
        </div>
      </section>

      {/* Contact strip */}
      {c.contact.visible ? (
        <section className="section adm-strip surface-ivory" aria-label="Contact the school office">
          <div className="container">
            <h2 className="visually-hidden">Contact the school office</h2>
            <address className="tiles" data-stagger>
              <div className="tile">
                <Icon name="phone" />
                <h3>{c.contact.call_title}</h3>
                <p>{c.contact.call_text}</p>
                <p className="tile__big">
                  {contact.phones.map((phone, i) => (
                    <span key={phone.href}>
                      {i > 0 ? <span aria-hidden="true"> / </span> : null}
                      <a href={phone.href}>{phone.label}</a>
                    </span>
                  ))}
                </p>
              </div>
              <div className="tile">
                <Icon name="mail" />
                <h3>{c.contact.email_title}</h3>
                <p>{c.contact.email_text}</p>
                <p className="tile__big">
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </p>
              </div>
              <div className="tile">
                <Icon name="pin" />
                <h3>{c.contact.visit_title}</h3>
                <p>{c.contact.visit_text}</p>
                <p className="tile__big">
                  <a href={contact.mapsUrl} target="_blank" rel="noopener">
                    {contact.addressShort}
                  </a>
                </p>
              </div>
            </address>
          </div>
        </section>
      ) : null}

      <Cta eyebrow={cta.eyebrow} title={cta.title} text={cta.text} actions={cta.actions} image={cta.image} wideArch />
      <SiteScripts />
    </>
  );
}
