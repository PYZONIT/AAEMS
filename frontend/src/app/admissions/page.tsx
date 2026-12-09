import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import type { CSSProperties, ReactNode } from "react";
import { Ast, Cta, Editorial, Faq, SectionHead, delay } from "@/components/Blocks";
import DocChecklist from "@/components/DocChecklist";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import EnquiryForm from "@/components/forms/EnquiryForm";
import { answers, documents, entryIntro, entryNote, entryPoints, fees, process, reasons } from "@/data/admissions";
import { contact, school } from "@/data/site";
import { getAdmissionsStatus } from "@/lib/cms";

export const metadata: Metadata = pageMeta("/admissions", "Admissions", "Admissions at Ali Allana English Medium School, Akkalkuwa: the process, age rules, entrance assessment and documents. Admissions will reopen soon.");


const curriculum = {
  "ib-pyp": (
    <>
      Candidate School
      <Ast /> for the IB Primary Years Programme
    </>
  ),
  "state-board": <>Maharashtra State Board</>,
};

/* Line drawings, 24×24 */
const I = {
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
const reasonIcons = [I.leaf, I.teacher];
const stepIcons = [I.chat, I.form, I.pencil, I.shield];

export default async function AdmissionsPage() {
  // The office can open or close admissions in the CMS; otherwise the published notice is shown
  const admissionsStatus = await getAdmissionsStatus();
  /** "Admissions are closed for now." + the rest of the notice. */
  const [statusHead, ...statusRest] = admissionsStatus.notice.split(". ");
  const statusLabel = admissionsStatus.open ? "Open" : "Closed for now";
  return (
    <>
      {/* Hero: the welcome on the left, an "admissions pass" with the live status on the right */}
      <section className="adx-hero" data-page-hero>
        <div className="container adx-hero__grid">
          <div className="adx-hero__copy">
            <nav className="crumbs" aria-label="Breadcrumb" data-intro>
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Admissions</span>
            </nav>
            <p className="eyebrow" data-intro>Admissions</p>
            <h1 className="adx-hero__title" data-split>
              Join the <em>AAEMS Family.</em>
            </h1>
            <p className="adx-hero__lead" data-intro>
              Admission to Grades 1–10 is by entrance examination. Here is everything a family needs: the steps, the stages, the documents and how to reach us.
            </p>
            <div className="adx-hero__actions" data-intro>
              <a className="btn" href="#visit" data-magnetic>Begin Your Enquiry <Icon name="arrow" /></a>
              <a className="btn btn--ghost-dark" href="/book-a-visit" data-magnetic>Book a Campus Visit <Icon name="arrow" /></a>
            </div>
          </div>

          <aside className={`adx-pass${admissionsStatus.open ? " is-open" : ""}`} aria-labelledby="adm-status-title" data-intro>
            <div className="adx-pass__photo">
              <Photo name="primary-years" alt="" sizes="(min-width: 900px) 30vw, 90vw" position="50% 28%" priority />
              <span className="adx-pass__stamp">{statusLabel}</span>
            </div>
            <div className="adx-pass__body">
              <p className="adx-pass__label" id="adm-status-title">
                <span className="adx-pass__dot" aria-hidden="true" />
                Admissions Status
              </p>
              <p className="adx-pass__text">
                <strong>{statusHead}.</strong> {statusRest.join(". ")}
              </p>
              <dl className="adx-pass__rows">
                {entryPoints.map((row) => (
                  <div key={row.stage}>
                    <dt>{row.stage}</dt>
                    <dd>{row.grades}</dd>
                    <dd className={`pill${admissionsStatus.open ? " pill--open" : ""}`}>{statusLabel}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="adx-pass__tear" aria-hidden="true" />
            <a className="adx-pass__foot" href="/contact">
              Contact the Office <Icon name="arrow" />
            </a>
          </aside>
        </div>
      </section>

      {/* What makes us different: four icon cards */}
      <section className="section surface-ivory" aria-labelledby="different-title">
        <div className="container">
          <SectionHead
            id="different-title"
            eyebrow="Why Choose AAEMS"
            title={
              <>
                What Makes Us <em>Different.</em>
              </>
            }
            lead="Choosing a school is one of the most important decisions a family makes. Here are the reasons families from across the region choose AAEMS."
          />
          <ul className="adx-reasons">
            <li data-reveal>
              <span className="adx-reasons__icon"><G d={I.search} /></span>
              <h3>Inquiry-Driven Learning</h3>
              <p>
                We teach for understanding, not just for tests. AAEMS is a Candidate School
                <Ast /> for the IB Primary Years Programme in Grades 1–5, and Grades 6–10 follow the Maharashtra State Board.
              </p>
            </li>
            {reasons.map((r, i) => (
              <li key={r.title} data-reveal style={delay((i + 1) * 90)}>
                <span className="adx-reasons__icon"><G d={i === 0 ? I.heart : reasonIcons[i - 1]} /></span>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The four steps as a road, left to right */}
      <section className="section adx-process surface-forest-deep" id="process" aria-labelledby="process-title">
        <div className="container">
          <SectionHead
            id="process-title"
            eyebrow="How Admission Works"
            title={
              <>
                The Admissions <em>Process.</em>
              </>
            }
            lead={
              <>
                <strong>{statusHead}.</strong> {process.intro}
              </>
            }
          />
          <ol className="adx-road">
            {process.steps.map((step, i) => (
              <li key={step.title} className="adx-road__step" data-reveal style={{ ...delay(i * 120), "--i": i } as CSSProperties}>
                <span className="adx-road__icon"><G d={stepIcons[i]} /></span>
                <p className="adx-road__count">Step {i + 1} <span aria-hidden="true">/ {process.steps.length}</span></p>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                {i === 0 ? <a className="link-arrow" href="#visit">Start here <Icon name="arrow" /></a> : null}
                {i === 3 ? <a className="link-arrow" href="#documents">The documents <Icon name="arrow" /></a> : null}
              </li>
            ))}
          </ol>
          <p className="adx-process__note" data-reveal>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="1.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
            {process.note}
          </p>
        </div>
      </section>

      {/* Age and the entrance examination (Launch Handbook H3): published as written */}
      <section className="section adx-guide surface-ivory" id="age-and-assessment" aria-labelledby="guide-title">
        <div className="container adx-guide__inner">
          <p className="eyebrow" data-reveal>Preparing for Admission</p>
          <h2 id="guide-title" data-split>
            Age and the <em>Entrance Examination.</em>
          </h2>
          <p className="lead" data-reveal>
            Admissions for this session are closed and will reopen soon. Admission is granted purely on merit and on the seats available in each class. The guidance below will help families prepare.
          </p>
          <div className="adx-guide__cols">
            <div data-reveal>
              <h3>Age</h3>
              <ul>
                <li>A child entering Grade 1 should have completed six years of age by 31 December of the year of admission, in line with Maharashtra State rules.</li>
                <li>For Grades 2 to 10, a child is placed in the grade that follows the one completed at the previous school, as shown on the transfer certificate and report card.</li>
                <li>Boarding is open to students from Grade 6 onwards.</li>
              </ul>
              <h3>Documents to bring when admissions open</h3>
              <p>
                Student&rsquo;s birth certificate, previous report card, transfer certificate, student&rsquo;s Aadhaar card, parents&rsquo; Aadhaar cards, address proof and four photographs.
              </p>
            </div>
            <div data-reveal>
              <h3>The entrance examination</h3>
              <p>Every child seeking admission is assessed, so that we can be sure the school is the right place for the child.</p>
              <ul>
                <li><strong>Grades 1 to 5:</strong> a short, friendly assessment of reading, writing and number work at the level of the grade the child has completed. For Grade 1, this is an informal meeting with the child, not a written paper.</li>
                <li><strong>Grades 6 to 10:</strong> a written paper in English and Mathematics at the level of the grade the child has completed. We look for a sound foundation in reading, writing and arithmetic.</li>
                <li><strong>Marathi:</strong> Marathi is a compulsory subject in all State schools of Maharashtra. For students coming from outside Maharashtra, we also check their readiness to learn Marathi.</li>
                <li>No coaching or special preparation is needed. The assessment follows what a child has already been taught.</li>
                <li>We decide on a child&rsquo;s readiness to learn with us, never on a family&rsquo;s ability to pay.</li>
                <li>Results are shared with parents within 24 hours.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Grades and entry points: two stage cards */}
      <section className="section surface-ivory" id="entry" aria-labelledby="entry-title">
        <div className="container">
          <SectionHead
            id="entry-title"
            eyebrow="Grades & Entry Points"
            title={
              <>
                Find the <em>Right Stage.</em>
              </>
            }
            lead={entryIntro}
          />
          <div className="adx-stages">
            {entryPoints.map((row, i) => (
              <article key={row.stage} className={`adx-stage adx-stage--${i === 0 ? "primary" : "secondary"}`} data-reveal style={delay(i * 120)}>
                <div className="adx-stage__photo">
                  <Photo name={i === 0 ? "gallery-walk" : "group-study"} alt="" sizes="(min-width: 900px) 20vw, 40vw" position="50% 35%" />
                </div>
                <div className="adx-stage__body">
                  <p className="adx-stage__grades">{row.grades}</p>
                  <h3>{row.stage} Years</h3>
                  <p className="adx-stage__curr">{curriculum[row.curriculum]}</p>
                  <p className="adx-stage__meta">
                    <span>{i === 0 ? "Day scholars" : "Day scholars & boarders"}</span>
                    <span className={`pill${admissionsStatus.open ? " pill--open" : ""}`}>{statusLabel}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
          <p className="note adm-entry__note" data-reveal>
            {entryNote} *Please see the{" "}
            <a className="text-link" href="#ib-status">
              IB candidacy statement
            </a>{" "}
            at the foot of this page.
          </p>
        </div>
      </section>

      {/* Documents: a checklist families can tick off */}
      <section className="section adx-docs surface-sage" id="documents" aria-labelledby="documents-title">
        <div className="container adx-docs__grid">
          <div className="adx-docs__text">
            <p className="eyebrow" data-reveal>Step 4 · Admission &amp; Documents</p>
            <h2 id="documents-title" data-split>
              Documents <em>Required.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              At admission, please bring the documents below. Tick them off as you gather them — it is only for you, nothing is saved or sent.
            </p>
          </div>
          <div data-reveal style={delay(150)}>
            <DocChecklist items={documents} />
          </div>
        </div>
      </section>

      {/* Fees & boarding: two cards */}
      <section className="section surface-ivory" id="fees" aria-labelledby="fees-title">
        <div className="container">
          <SectionHead
            id="fees-title"
            eyebrow="Fees"
            title={
              <>
                Fees <em>&amp; Boarding.</em>
              </>
            }
            lead={
              <>
                Fee details for the coming academic year are available from the school office — please call{" "}
                <a className="text-link" href={contact.phones[0].href}>{contact.phones[0].label}</a> or write to{" "}
                <a className="text-link" href={`mailto:${contact.email}`}>{contact.email}</a>.
              </>
            }
          />
          <div className="adx-fees">
            <div className="adx-fee" data-reveal>
              <span className="adx-fee__icon"><G d={I.sun} /></span>
              <h3>Day scholars</h3>
              <p className="adx-fee__what">Tuition only</p>
              <p>Grades 1–10</p>
            </div>
            <div className="adx-fee adx-fee--board" data-reveal style={delay(120)}>
              <span className="adx-fee__icon"><G d={I.home} /></span>
              <h3>Boarders</h3>
              <p className="adx-fee__what">Tuition and hostel charges</p>
              <p>{fees.boarding}</p>
              <a className="link-arrow" href="/campus-life#boarding">Boarding &amp; Hostel <Icon name="arrow" /></a>
            </div>
          </div>
        </div>
      </section>

      {/* Questions */}
      <section className="section surface-ivory-2" id="faqs" aria-labelledby="faq-title">
        <Editorial
          id="faq-title"
          eyebrow="FAQs"
          title={
            <>
              Frequently Asked <em>Questions.</em>
            </>
          }
          aside={
            <>
              <p className="lead" data-reveal style={delay(120)}>
                Have a question not answered here? The school office is happy to speak with you directly.
              </p>
              <a className="link-arrow" href="/contact" data-reveal style={delay(180)}>
                Contact the Office <Icon name="arrow" />
              </a>
            </>
          }
        >
          <Faq
            items={[
              {
                question: "Is AAEMS an IB World School?",
                answer: (
                  <p>
                    Not yet. AAEMS is a Candidate School
                    <Ast /> for the IB Primary Years Programme and is pursuing authorization as an IB World School. During candidacy, the PYP is not being offered under authorized status: it is being implemented in our primary grades (1–5) only on a trial basis, as a candidate school. Candidate status gives no guarantee that authorization will be granted. Our secondary grades (6–10) follow the Maharashtra State Board.
                  </p>
                ),
              },
              { question: "What is the medium of instruction?", answer: answers.language },
              { question: "Is AAEMS a boarding school?", answer: answers.boarding },
              { question: "What documents are required at admission?", answer: answers.documents },
              { question: "Is the school co-educational?", answer: answers.coed },
              { question: "How can I arrange a campus visit?", answer: answers.visit },
            ]}
          />
        </Editorial>
      </section>

      {/* Enquiry */}
      <section className="section adm-enquire surface-forest-deep" id="enquire" aria-labelledby="enquire-title">
        <div className="container grid-12 adm-enquire__grid">
          <div className="adm-enquire__info">
            <p className="eyebrow" data-reveal>
              Step 1 · Enquire &amp; Visit
            </p>
            <h2 id="enquire-title" data-split>
              Begin Your <em>Enquiry.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              {process.steps[0].text}
            </p>
            <p className="admissions__status" data-reveal style={delay(180)}>
              <span className="admissions__status-dot" aria-hidden="true"></span>
              <span>
                <strong>{statusHead}.</strong> {statusRest.join(". ")}
              </span>
            </p>
            <a className="link-arrow" href="/book-a-visit" data-reveal style={delay(240)}>
              Book a Campus Visit <Icon name="arrow" />
            </a>
          </div>
          <div className="admissions__form" id="visit" data-reveal style={delay(150)}>
            <EnquiryForm />
          </div>
        </div>
      </section>

      {/* Contact strip */}
      <section className="section adm-contact surface-ivory" aria-label="Contact the school office">
        <div className="container">
          <h2 className="visually-hidden">Contact the school office</h2>
          <address className="tiles" data-stagger>
            <div className="tile">
              <Icon name="phone" />
              <h3>Call Us</h3>
              <p>Speak directly with the school office.</p>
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
              <h3>Email Us</h3>
              <p>Send us your questions anytime.</p>
              <p className="tile__big">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </p>
            </div>
            <div className="tile">
              <Icon name="pin" />
              <h3>Visit Us</h3>
              <p>{school.name}</p>
              <p className="tile__big">
                <a href={contact.mapsUrl} target="_blank" rel="noopener">
                  {contact.addressShort}
                </a>
              </p>
            </div>
          </address>
        </div>
      </section>

      <Cta
        eyebrow="Admissions"
        title={
          <>
            Your Child&apos;s Journey <em>Begins Here.</em>
          </>
        }
        text="Admissions are closed for now. Keep checking this page for the next academic year, and feel free to contact the office with any questions."
        actions={[
          { label: "Get in Touch", href: "/contact" },
          { label: "Explore the Campus", href: "/campus" },
        ]}
        image="students-path"
        imagePosition="35% 50%"
        wideArch
      />
      <SiteScripts />
    </>
  );
}
