import type { Metadata } from "next";
import { Ast, Cta, Editorial, Faq, PageHero, Rows, SectionHead, delay } from "@/components/Blocks";
import Icon, { Khatam } from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import EnquiryForm from "@/components/forms/EnquiryForm";
import { answers, documents, entryIntro, entryNote, entryPoints, fees, process, reasons } from "@/data/admissions";
import { contact, school } from "@/data/site";
import { getAdmissionsStatus } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Admissions — Join the AAEMS Family",
  description:
    "Admissions at Ali Allana English Medium School, Akkalkuwa — currently closed; process, entrance examination, documents, fees and boarding for Std 6–10.",
  alternates: { canonical: "/admissions" },
  openGraph: { url: "/admissions", title: "Admissions — Join the AAEMS Family" },
};


const curriculum = {
  "ib-pyp": (
    <>
      Candidate School
      <Ast /> for the IB Primary Years Programme
    </>
  ),
  "state-board": <>Maharashtra State Board</>,
};

export default async function AdmissionsPage() {
  // The office can open or close admissions in the CMS; otherwise the published notice is shown
  const admissionsStatus = await getAdmissionsStatus();
  /** "Admissions are closed for now." + the rest of the notice. */
  const [statusHead, ...statusRest] = admissionsStatus.notice.split(". ");
  const statusLabel = admissionsStatus.open ? "Open" : "Closed for now";
  return (
    <>
      <PageHero
        crumb="Admissions"
        eyebrow="Admissions"
        title={
          <>
            Join the <em>AAEMS Family.</em>
          </>
        }
        lead={admissionsStatus.notice}
        image="primary-years"
        imagePosition="50% 30%"
        caption="A primary student at AAEMS"
        actions={[
          { label: "Begin Your Enquiry", href: "#visit" },
          { label: "Book a Campus Visit", href: "/book-a-visit", variant: "ghost" },
        ]}
      />

      {/* Status: said first, and plainly */}
      <section className="adm-status surface-forest-deep" aria-labelledby="adm-status-title">
        <div className="container adm-status__inner">
          <p className="adm-status__label">
            <span className="adm-status__dot" aria-hidden="true"></span>
            <span id="adm-status-title">Admissions Status</span>
          </p>
          <p className="adm-status__text">
            <strong>{statusHead}.</strong> {statusRest.join(". ")}
          </p>
          <a className="link-arrow" href="/contact">
            Contact the Office <Icon name="arrow" />
          </a>
        </div>
      </section>

      {/* What makes us different */}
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
          <Rows
            items={[
              {
                title: "Inquiry-Driven Learning",
                text: (
                  <p>
                    We teach for understanding, not just for tests. AAEMS is a Candidate School
                    <Ast /> for the IB Primary Years Programme in Grades 1–5, and Grades 6–10 follow the Maharashtra State Board.
                  </p>
                ),
              },
              ...reasons,
            ]}
          />
        </div>
      </section>

      {/* The four steps: the heading stays while the path scrolls past */}
      <section className="section adm-process surface-forest" id="process" aria-labelledby="process-title">
        <Khatam className="adm-process__mark" ring />
        <div className="container adm-process__grid">
          <div className="adm-process__aside">
            <p className="eyebrow" data-reveal>
              Admissions Status
            </p>
            <h2 id="process-title" data-split>
              The Admissions <em>Process.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              <strong>{statusHead}.</strong> {process.intro}
            </p>
            <div data-reveal style={delay(200)}>
              <a className="btn btn--gold" href="#visit" data-magnetic>
                Begin Your Enquiry <Icon name="arrow" />
              </a>
            </div>
          </div>

          <div className="adm-process__path">
            <ol className="adm-path">
              {process.steps.map((step, i) => (
                <li className="adm-path__step" key={step.title} data-reveal style={delay(i * 60)}>
                  <span className="adm-path__num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div className="adm-path__body">
                    <p className="adm-path__count">
                      Step {i + 1} <span aria-hidden="true">/ {process.steps.length}</span>
                    </p>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="callout adm-process__note" data-reveal>
              {process.note}
            </p>
          </div>
        </div>
      </section>

      {/* Grades and entry points */}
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
          <div className="table-wrap adm-entry" data-reveal>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Stage</th>
                  <th scope="col">Grades</th>
                  <th scope="col">Curriculum</th>
                  <th scope="col">Admission</th>
                </tr>
              </thead>
              <tbody>
                {entryPoints.map((row) => (
                  <tr key={row.stage}>
                    <th scope="row">{row.stage}</th>
                    <td data-label="Grades">{row.grades}</td>
                    <td data-label="Curriculum">{curriculum[row.curriculum]}</td>
                    <td data-label="Admission">
                      <span className={`pill${admissionsStatus.open ? " pill--open" : ""}`}>{statusLabel}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

      {/* Documents: the published list as a checklist */}
      <section className="section adm-docs surface-sage" id="documents" aria-labelledby="documents-title">
        <div className="container adm-docs__grid">
          <div className="adm-docs__media">
            <div className="adm-docs__frame frame" data-reveal="wipe">
              <Photo name="library-reading-room" sizes="(min-width: 900px) 32vw, 70vw" position="50% 50%" parallax />
            </div>
          </div>
          <div className="adm-docs__text">
            <p className="eyebrow" data-reveal>
              Step 4 · Admission &amp; Documents
            </p>
            <h2 id="documents-title" data-split>
              Documents <em>Required.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              At admission, please bring:
            </p>
            <ul className="adm-checklist" data-stagger>
              {documents.map((doc, i) => (
                <li key={doc}>
                  <span className="adm-checklist__box" aria-hidden="true">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3.5 8.5l3 3 6-7" />
                    </svg>
                  </span>
                  <span className="adm-checklist__text">{doc}</span>
                  <span className="adm-checklist__num numeral" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Fees & boarding */}
      <section className="section surface-ivory" id="fees" aria-labelledby="fees-title">
        <Editorial
          id="fees-title"
          eyebrow="Fees"
          title={
            <>
              Fees <em>&amp; Boarding.</em>
            </>
          }
        >
          <p className="lead" data-reveal>
            Fee details for the coming academic year are available from the school office — please call{" "}
            <a className="text-link" href={contact.phones[0].href}>
              {contact.phones[0].label}
            </a>{" "}
            or write to{" "}
            <a className="text-link" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
            . {fees.structure}
          </p>
          <dl className="adm-fees" data-reveal style={delay(100)}>
            <div>
              <dt>Day scholars</dt>
              <dd>Tuition only</dd>
            </div>
            <div>
              <dt>Boarders</dt>
              <dd>Tuition and hostel charges</dd>
            </div>
          </dl>
          <p className="callout" data-reveal style={delay(160)}>
            {fees.boarding}
          </p>
          <a className="link-arrow" href="/campus-life#boarding" data-reveal style={delay(200)}>
            Boarding &amp; Hostel <Icon name="arrow" />
          </a>
        </Editorial>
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
        image="hero-3"
        imagePosition="70% 50%"
      />
      <SiteScripts />
    </>
  );
}
