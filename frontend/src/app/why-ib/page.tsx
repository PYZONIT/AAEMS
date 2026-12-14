import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Editorial, Faq, SectionHead, delay } from "@/components/Blocks";
import ChapterNav from "@/components/ChapterNav";
import WelcomeHero from "@/components/WelcomeHero";
import Icon, { GrowthMark } from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import { Inline, Paragraphs } from "@/components/Text";
import { getFaqs } from "@/lib/cms";
import { contentMeta, getPage } from "@/lib/content";
import "@/styles/routes/why-ib.css";

/*
 * Every word and photograph here is edited under Website pages → Why the IB? (backend/cms/pages/why_ib.py);
 * the questions and answers are the FAQ collection (page "Why the IB?"), with the list below used only when the CMS cannot be reached.
 * The four IB figures (Launch Handbook A8) link to the IB pages they are copied from: when they are copied
 * again, update them in the CMS, in the FAQ answers and in IB_SCHOOLS_IN_INDIA here.
 */
export function generateMetadata(): Promise<Metadata> {
  return contentMeta("why-ib", "/why-ib");
}

const IB_SCHOOLS_IN_INDIA = 273;

/* Line drawings (24×24) for the "Why it fits" cards; editors choose one per pair */
const pairIcon: Record<string, ReactNode> = {
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.3 2.3 3.5 5.2 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.2-3.5-8.5S9.7 5.8 12 3.5Z" /></>,
  inquiry: <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5.5 5.5" /><path d="M10.5 7.5a3 3 0 0 1 3 3" /></>,
  character: <><path d="M12 3.5v17M7.5 20.5h9M5 6.5h14" /><path d="m5 6.5-2.5 6a2.5 2.5 0 0 0 5 0Z" /><path d="m19 6.5-2.5 6a2.5 2.5 0 0 0 5 0Z" /></>,
};

/** CMS paragraphs, split on empty lines (as <Paragraphs> does), so each can carry its own reveal delay. */
const paragraphs = (text: string) => (text ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

const questions: { question: string; answer: ReactNode }[] = [
  {
    question: "Is the IB a foreign curriculum?",
    answer:
      `The framework was designed in Geneva and is used in over 160 countries, including ${IB_SCHOOLS_IN_INDIA} IB World Schools in India, where the first opened in 1976. But the PYP has no fixed content of its own: what children inquire into is decided by the school, in its own context. Our units of inquiry are about Akkalkuwa, Maharashtra and India before they are about anywhere else. The IB supplies the way of learning; the world the children learn about is their own.`,
  },
  {
    question: "Is it compatible with a faith-based school?",
    answer:
      "Yes. The IB sets the framework for learning, not the faith of the school: it asks schools to develop principled, caring, open-minded people, and leaves the values in which they are raised to the school. Faith-based schools around the world run the PYP, and so do we — a school rooted in Islamic values that welcomes families of every faith. As this page tries to show, the IB’s aims and our tradition’s teachings on knowledge, character and the unity of mankind sit comfortably together.",
  },
  {
    question: "Will my child be ready for the Grade 10 board examination?",
    answer:
      "Grades 6–10 follow the Maharashtra State Board, and children sit the board examination as before. The PYP years are designed to make them stronger for it: children who have learned to read closely, reason, write clearly and manage their own learning do better in examinations, not worse.",
  },
  {
    question: "Why not simply move to CBSE?",
    answer:
      "CBSE is a good board, and a change of board alone would have been easier. But a board mostly changes the examination; we wanted to change how children learn in the years before examinations matter. The PYP is a framework for exactly that — for the primary years, where habits of mind are formed — and it is the one we judged most faithful to what we believe education is for.",
  },
  {
    question: "Will the fees go up?",
    answer:
      "Our aim is the opposite: to show that an IB education can be delivered at a fee families here can afford. Teacher training and pay are protected costs; they are met through the institution and its partners, not through fee increases. Current fee details are available from the school office.",
  },
  {
    question: "What if authorization is not granted?",
    answer:
      "Then the children will still have had five years of inquiry-based teaching from well-trained teachers in a school that cares about their character, and will continue into Grades 6–10 on the State Board as planned. Nothing a child gains in a PYP classroom depends on a certificate on the wall. But we are working for authorization, and we will keep you informed at every stage.",
  },
];

function PracticeColumn({ id, kicker, title, items, kind }: { id: string; kicker: string; title: ReactNode; items: string[]; kind: "change" | "stay" }) {
  return (
    <div className={`ib-practice__col ib-practice__col--${kind}`} data-reveal>
      <p className="ib-practice__kicker numeral" aria-hidden="true">
        {kicker}
      </p>
      <h3 id={id}>{title}</h3>
      <ol aria-labelledby={id}>
        {items.map((item, i) => (
          <li key={item + i}>
            <span className="ib-practice__mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {kind === "change" ? <path d="M5 12h14M13 6l6 6-6 6" /> : <path d="m5 12.5 4.5 4.5L19 7.5" />}
              </svg>
            </span>
            <p>
              <Inline text={item} />
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default async function WhyIbPage() {
  const [c, cmsFaqs] = await Promise.all([getPage("why-ib"), getFaqs("why-ib")]);
  const { hero, fair, what, figures, fits, access, practice, teachers, journey, closing } = c;
  const faqs = cmsFaqs ? cmsFaqs.map((f) => ({ question: f.question, answer: f.answer })) : questions;
  const showQuestions = c.questions.visible && faqs.length > 0;
  // A button to the questions would lead nowhere while there are none to show
  const heroActions = showQuestions ? hero.actions : hero.actions.filter((action) => action.href !== "#questions");
  const chapters = [
    { id: "a-fair-question", label: fair.menu_label, show: true },
    { id: "what-the-ib-is", label: what.menu_label, show: what.visible },
    { id: "why-it-fits", label: fits.menu_label, show: fits.visible },
    { id: "access", label: access.menu_label, show: access.visible },
    { id: "in-practice", label: practice.menu_label, show: practice.visible },
    { id: "teachers", label: teachers.menu_label, show: teachers.visible },
    { id: "where-we-are", label: journey.menu_label, show: true },
    { id: "questions", label: c.questions.menu_label, show: showQuestions },
  ];
  return (
    <>
      <WelcomeHero
        crumb={hero.crumb}
        eyebrow={hero.eyebrow}
        title={hero.title}
        lead={hero.lead}
        image={hero.image}
        caption={hero.caption}
        actions={heroActions}
      />

      <ChapterNav label={hero.chapters_label} items={chapters.filter((ch) => ch.show).map(({ id, label }) => ({ id, label }))} />

      {/* A fair question */}
      <section className="section ib-open surface-ivory" id="a-fair-question" aria-labelledby="fair-title">
        <div className="container">
          <header className="ib-open__head">
            <p className="eyebrow" data-reveal>
              {fair.eyebrow}
            </p>
            <h2 id="fair-title" data-split>
              <Inline text={fair.title} />
            </h2>
          </header>
          <p className="ib-open__lede" data-reveal>
            <Inline text={fair.lead} />
          </p>
          <div className="ib-open__body">
            <GrowthMark className="ib-open__mark" ring />
            <div className="ib-open__text">
              <Paragraphs text={fair.body} data-reveal="" />
              {fair.callout ? (
                <p className="callout" data-reveal style={delay(120)}>
                  <Inline text={fair.callout} />
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* What the IB is */}
      {what.visible ? (
        <section className="section ib-what surface-ivory-2" id="what-the-ib-is" aria-labelledby="what-title">
          <div className="container">
            <SectionHead id="what-title" eyebrow={what.eyebrow} title={what.title} lead={what.lead} />
            <div className="ib-what__grid">
              <div className="ib-what__text">
                {paragraphs(what.body).map((p, i) => (
                  <p key={i} data-reveal style={i ? delay(i * 100) : undefined}>
                    <Inline text={p} />
                  </p>
                ))}
              </div>
              <figure className="ib-mission" data-reveal style={delay(150)}>
                <blockquote>{what.mission}</blockquote>
                <figcaption>{what.mission_source}</figcaption>
              </figure>
            </div>
          </div>
        </section>
      ) : null}

      {/* The IB in figures */}
      {figures.visible ? (
        <section className="ib-stats surface-forest" aria-label="The IB in figures">
          <div className="container">
            <ul className="ib-stats__list" data-stagger>
              {figures.items.map((f, i) => (
                <li key={f.value + i}>
                  <strong data-count={/^\d+$/.test(f.value) ? Number(f.value) : undefined}>{f.value}</strong>
                  <span><a href={f.href} target="_blank" rel="noopener">{f.label}</a></span>
                </li>
              ))}
            </ul>
            {figures.note ? (
              <p className="ib-stats__note" data-reveal>
                <Inline text={figures.note} />
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Why it fits */}
      {fits.visible ? (
        <section className="section ib-fits surface-ivory" id="why-it-fits" aria-labelledby="fits-title">
          <div className="container">
            <SectionHead id="fits-title" eyebrow={fits.eyebrow} title={fits.title} lead={fits.lead} />
            <div className="ib-pairs">
              {fits.pairs.map((p, i) => (
                <article className="ib-pair" key={p.title + i}>
                  <div className="ib-pair__ib" data-reveal>
                    <div className="ib-pair__top">
                      <span className="ib-pair__icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{pairIcon[p.icon]}</svg>
                      </span>
                      <span className="ib-pair__num" aria-hidden="true">{String(i + 1).padStart(2, "0")} / {String(fits.pairs.length).padStart(2, "0")}</span>
                    </div>
                    <h3>{p.title}</h3>
                    <p className="ib-pair__label">{fits.ib_label}</p>
                    <p>
                      <Inline text={p.ib} />
                    </p>
                  </div>
                  <span className="ib-pair__link" aria-hidden="true">&amp;</span>
                  <figure className="ib-pair__ours" data-reveal style={delay(150)}>
                    <p className="ib-pair__label">{fits.ours_label}</p>
                    <blockquote>{p.quote}</blockquote>
                    <figcaption>{p.source}</figcaption>
                  </figure>
                </article>
              ))}
            </div>
            {fits.closing ? (
              <p className="ib-fits__close" data-reveal>
                <Inline text={fits.closing} />
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Why for these children */}
      {access.visible ? (
        <section className="section ib-access surface-sage" id="access" aria-labelledby="access-title">
          <div className="container">
            <SectionHead id="access-title" eyebrow={access.eyebrow} title={access.title} lead={access.lead} />
            <div className="ib-access__grid">
              <div className="ib-access__media">
                <div className="ib-access__frame frame" data-reveal="wipe">
                  <Photo name={access.image} sizes="(min-width: 900px) 34vw, 92vw" parallax />
                </div>
                <div className="ib-access__inset frame" data-reveal="wipe" style={delay(250)}>
                  <Photo name={access.inset} sizes="(min-width: 900px) 16vw, 40vw" />
                </div>
              </div>
              <div className="ib-access__text">
                <p className="lead" data-reveal>
                  <Inline text={access.intro} />
                </p>
                <Paragraphs text={access.body} data-reveal="" />
                {access.last ? (
                  <p className="ib-access__last" data-reveal>
                    <Inline text={access.last} />
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* What it means for your child */}
      {practice.visible ? (
        <section className="section ib-practice surface-forest-deep" id="in-practice" aria-labelledby="practice-title">
          <div className="container">
            <SectionHead id="practice-title" eyebrow={practice.eyebrow} title={practice.title} lead={practice.lead} />
            <div className="ib-practice__grid">
              <PracticeColumn id="practice-changes" kicker="i." title={<Inline text={practice.changes_title} />} items={practice.changes} kind="change" />
              <PracticeColumn id="practice-stays" kicker="ii." title={<Inline text={practice.stays_title} />} items={practice.stays} kind="stay" />
            </div>
          </div>
        </section>
      ) : null}

      {/* What it means for our teachers */}
      {teachers.visible ? (
        <section className="section ib-teachers surface-ivory" id="teachers" aria-labelledby="teachers-title">
          <div className="container ib-teachers__grid">
            <div className="ib-teachers__text">
              <p className="eyebrow" data-reveal>
                {teachers.eyebrow}
              </p>
              <h2 id="teachers-title" data-split>
                <Inline text={teachers.title} />
              </h2>
              {teachers.lead ? (
                <p className="lead" data-reveal style={delay(120)}>
                  <Inline text={teachers.lead} />
                </p>
              ) : null}
              {paragraphs(teachers.body).map((p, i) => (
                <p key={i} data-reveal style={delay(160 + i * 40)}>
                  <Inline text={p} linkClass="text-link" />
                </p>
              ))}
            </div>
            <div className="ib-teachers__media">
              <div className="ib-teachers__frame frame" data-reveal="wipe">
                <Photo name={teachers.image} sizes="(min-width: 900px) 46vw, 92vw" parallax />
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Where we are */}
      <section className="section ib-journey surface-ivory-2" id="where-we-are" aria-labelledby="journey-title">
        <Editorial
          id="journey-title"
          eyebrow={journey.eyebrow}
          title={journey.title}
          aside={
            <img
              className="ib-journey__logo"
              src="/images/ib-pyp-candidacy-640.webp"
              alt="IB Primary Years Programme – In Candidacy"
              width={640}
              height={172}
              loading="lazy"
              decoding="async"
              data-reveal
              style={delay(150)}
            />
          }
        >
          <p className="lead" data-reveal>
            <Inline text={journey.lead} />
          </p>
          {journey.callout ? (
            <p className="callout" data-reveal>
              <Inline text={journey.callout} />
            </p>
          ) : null}
          <ol className="ib-steps" aria-label="The road to IB authorization" data-reveal>
            {journey.steps.map((step, i) => (
              <li key={step.title + i} className={`ib-steps__item is-${step.state}`}>
                <span className="ib-steps__dot" aria-hidden="true">{step.state === "done" ? "✓" : i + 1}</span>
                <div>
                  <p className="ib-steps__title">
                    {step.title}
                    {step.state === "now" ? <span className="ib-steps__here">{journey.here_label}</span> : null}
                  </p>
                  <p className="ib-steps__text">
                    <Inline text={step.text} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
          {journey.closing ? (
            <p data-reveal>
              <Inline text={journey.closing} />
            </p>
          ) : null}
        </Editorial>
      </section>

      {/* The questions parents ask */}
      {showQuestions ? (
        <section className="section ib-questions surface-ivory" id="questions" aria-labelledby="questions-title">
          <div className="container">
            <SectionHead id="questions-title" eyebrow={c.questions.eyebrow} title={c.questions.title} />
            <Faq items={faqs} />
          </div>
        </section>
      ) : null}

      {/* Closing */}
      {closing.visible ? (
        <section className="section quote-band ib-closing surface-forest" aria-label="One community at a time">
          <GrowthMark className="quote-band__mark" ring />
          <div className="container">
            <figure>
              <p className="eyebrow" data-reveal>
                {closing.eyebrow}
              </p>
              <blockquote data-split>{closing.quote}</blockquote>
              {closing.source ? <figcaption data-reveal>{closing.source}</figcaption> : null}
            </figure>
            {closing.text ? (
              <p className="quote-band__after" data-reveal>
                <Inline text={closing.text} />
              </p>
            ) : null}
            {closing.actions.length ? (
              <div className="quote-band__actions" data-reveal style={delay(120)}>
                {closing.actions.map((a, i) => (
                  <a key={a.href + a.label + i} className={i === 0 ? "btn btn--gold" : "btn btn--ghost-light"} href={a.href} data-magnetic>
                    {a.label} <Icon name="arrow" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <SiteScripts />
    </>
  );
}
