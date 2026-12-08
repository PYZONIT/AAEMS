import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import type { ReactNode } from "react";
import { Ast, Editorial, Faq, SectionHead, delay } from "@/components/Blocks";
import ChapterNav from "@/components/ChapterNav";
import WelcomeHero from "@/components/WelcomeHero";
import Icon, { GrowthMark } from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";

export const metadata: Metadata = pageMeta("/why-ib", "Why the IB?", "Why Ali Allana English Medium School in Akkalkuwa chose to become a Candidate School for the IB Primary Years Programme, and what it means for your child.");

/**
 * The four IB figures (Launch Handbook A8). Each links to the IB page it is copied from: India
 * figures from ibo.org/country/IN, worldwide figures from the IB's facts and figures. When the
 * numbers are copied again, update them here, in the FAQ below and in IB_FIGURES_CHECKED.
 * `count` is set only where the value is a plain integer.
 */
const IB_FACTS = "https://www.ibo.org/about-the-ib/facts-and-figures/";
const IB_INDIA = "https://www.ibo.org/country/IN/";
const IB_FIGURES_CHECKED = "May 2026";
const IB_SCHOOLS_IN_INDIA = 273;
const figures: { value: string; count?: number; label: string; href: string }[] = [
  { value: "1968", count: 1968, label: "founded, Geneva", href: IB_FACTS },
  { value: "6,200+", label: "schools in over 160 countries", href: IB_FACTS },
  { value: String(IB_SCHOOLS_IN_INDIA), count: IB_SCHOOLS_IN_INDIA, label: "IB World Schools in India; 181 offer the PYP", href: IB_INDIA },
  { value: "1983", count: 1983, label: "Association of Indian Universities first recognised the IB Diploma", href: IB_INDIA },
];

const pairings: { title: string; ib: string; quote: string; source: string; icon: ReactNode }[] = [
  {
    title: "International-mindedness",
    icon: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.3 2.3 3.5 5.2 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.2-3.5-8.5S9.7 5.8 12 3.5Z" /></>,
    ib: "The IB asks schools to develop “internationally minded people who, recognising their common humanity and shared guardianship of the planet, help to create a better and more peaceful world.” It wants children to understand that other people, with their differences, can also be right.",
    quote:
      "“O mankind, We created you from a male and a female and made you peoples and tribes so that you may come to know one another. Truly the most noble of you in the sight of God is the most righteous of you.”",
    source: "The Qur’an, 49:13",
  },
  {
    title: "Inquiry",
    icon: <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5.5 5.5" /><path d="M10.5 7.5a3 3 0 0 1 3 3" /></>,
    ib: "The PYP is built on inquiry: children learn by asking, investigating and constructing understanding, not by receiving it. The IB learner is an inquirer first — someone who never stops asking.",
    quote: "“My Lord, increase me in knowledge.”",
    source: "The Qur’an, 20:114",
  },
  {
    title: "Character",
    icon: <><path d="M12 3.5v17M7.5 20.5h9M5 6.5h14" /><path d="m5 6.5-2.5 6a2.5 2.5 0 0 0 5 0Z" /><path d="m19 6.5-2.5 6a2.5 2.5 0 0 0 5 0Z" /></>,
    ib: "Of the ten learner-profile attributes, more than half are about character rather than intellect: principled, caring, open-minded, balanced, reflective, courageous. The IB measures a school by the people it produces, not only the marks.",
    quote: "“I was sent only to perfect good character.”",
    source: "The Prophet Muhammad, peace be upon him · Hadith (Musnad Aḥmad)",
  },
];

const changes = [
  "Lessons are organised around units of inquiry — big questions that bring subjects together — rather than one textbook chapter at a time.",
  "Children are expected to ask, investigate, explain and reflect, not only to answer. Classrooms are busier and more talkative.",
  "Assessment looks at understanding and skills over time, through work the children actually do, not only through term examinations.",
  "The learner profile is used openly: children know what it means to be principled or open-minded, and are noticed when they are.",
  "Every PYP teacher receives sustained professional development and is supported by an experienced leadership team.",
];

const stays = [
  "English remains the medium of instruction; Hindi and Marathi are taught; Urdu is an optional additional language.",
  "Reading, writing and mathematics are taught rigorously every day — inside the inquiry, not instead of it.",
  "Grades 6–10 continue on the Maharashtra State Board, leading to the Grade 10 board examination.",
  "The school’s culture — rooted in faith, respectful of every faith — is unchanged.",
  "Fees remain within reach of our families.",
];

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

/* The road to authorization. Only "Candidacy" carries a date: the one stated on this page. */
const steps = [
  { t: "Consideration", d: "The school studies the programme and prepares to apply.", state: "done" },
  { t: "Candidacy", d: "Since October 2026: the PYP runs in Grades 1–5 on a trial basis, teachers train and policies are built.", state: "now" },
  { t: "Verification visit", d: "The IB visits the school to see the programme in practice.", state: "next" },
  { t: "Authorization decision", d: "The IB decides whether to authorize the school. It is not guaranteed.", state: "next" },
];

function PracticeColumn({ id, kicker, title, items, kind }: { id: string; kicker: string; title: ReactNode; items: string[]; kind: "change" | "stay" }) {
  return (
    <div className={`ib-practice__col ib-practice__col--${kind}`} data-reveal>
      <p className="ib-practice__kicker numeral" aria-hidden="true">
        {kicker}
      </p>
      <h3 id={id}>{title}</h3>
      <ol aria-labelledby={id}>
        {items.map((item) => (
          <li key={item}>
            <span className="ib-practice__mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {kind === "change" ? <path d="M5 12h14M13 6l6 6-6 6" /> : <path d="m5 12.5 4.5 4.5L19 7.5" />}
              </svg>
            </span>
            <p>{item}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function WhyIbPage() {
  return (
    <>
      <WelcomeHero
        crumb="Why the IB?"
        eyebrow="Primary Years Programme · Grades 1–5"
        title={
          <>
            Why <em>the IB?</em>
          </>
        }
        lead="Why a school in the tribal belt of Nandurbar chose the Primary Years Programme — and what it means for your child."
        image="worksheets-group"
        imagePosition="50% 35%"
        caption="Students learning together"
        actions={[
          { label: "The Questions Parents Ask", href: "#questions" },
          { label: "Book a Campus Visit", href: "/book-a-visit", ghost: true },
        ]}
      />

      <ChapterNav
        items={[
          { id: "a-fair-question", label: "A Fair Question" },
          { id: "what-the-ib-is", label: "In Brief" },
          { id: "why-it-fits", label: "Why It Fits" },
          { id: "access", label: "Access" },
          { id: "in-practice", label: "In Practice" },
          { id: "teachers", label: "Teachers" },
          { id: "where-we-are", label: "Where We Are" },
          { id: "questions", label: "Questions" },
        ]}
      />

      {/* A fair question */}
      <section className="section ib-open surface-ivory" id="a-fair-question" aria-labelledby="fair-title">
        <div className="container">
          <header className="ib-open__head">
            <p className="eyebrow" data-reveal>
              A Fair Question
            </p>
            <h2 id="fair-title" data-split>
              Why Would a School Like Ours <em>Choose This?</em>
            </h2>
          </header>
          <p className="ib-open__lede" data-reveal>
            We are a State Board school in Akkalkuwa. Most of our families pay about a thousand rupees a month. Most of our teachers had never heard of the International Baccalaureate two years ago. And we have chosen to take our primary years through the most demanding primary curriculum in the world.
          </p>
          <div className="ib-open__body">
            <GrowthMark className="ib-open__mark" ring />
            <div className="ib-open__text">
              <p data-reveal>
                People ask us why, and they are right to. The honest answer is not that the IB is prestigious, though it is. It is that when we looked carefully at what we wanted for our children — minds that ask, character that holds, and a sense of belonging to the whole human family — we found that the IB had written it down more clearly than any other curriculum we could find. This page explains that answer properly.
              </p>
              <p className="callout" data-reveal style={delay(120)}>
                Ali Allana English Medium School is a Candidate School
                <Ast /> for the Primary Years Programme (PYP), Grades 1–5. We do not offer the Middle Years Programme or the Diploma Programme; Grades 6–10 follow the Maharashtra State Board.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What the IB is */}
      <section className="section ib-what surface-ivory-2" id="what-the-ib-is" aria-labelledby="what-title">
        <div className="container">
          <SectionHead
            id="what-title"
            eyebrow="In Brief"
            title={
              <>
                What <em>the IB Is.</em>
              </>
            }
            lead="A non-profit educational foundation, started in Geneva in 1968, whose programmes are now taught in schools across the world."
          />
          <div className="ib-what__grid">
            <div className="ib-what__text">
              <p data-reveal>
                The International Baccalaureate (IB) is not a textbook or a syllabus. It is a framework for how children learn: through inquiry rather than dictation, around big ideas rather than isolated facts, with a clear picture of the kind of person the school is trying to help a child become. That picture is the IB learner profile — ten attributes, from inquirer and thinker to caring, principled and open-minded.
              </p>
              <p data-reveal style={delay(100)}>
                In the Primary Years Programme, a Grade 2 class does not simply cover &quot;water&quot; in the science chapter. It spends weeks inquiring into how water shapes the lives of people — including their own town — asking questions, investigating, and taking some action with what they learn. Reading, writing and mathematics are taught rigorously, but inside that inquiry, so that children understand why they are learning them.
              </p>
            </div>
            <figure className="ib-mission" data-reveal style={delay(150)}>
              <blockquote>
                “The International Baccalaureate aims to develop inquiring, knowledgeable and caring young people who help to create a better and more peaceful world through intercultural understanding and respect.”
              </blockquote>
              <figcaption>IB mission statement</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* The IB in figures */}
      <section className="ib-stats surface-forest" aria-label="The IB in figures">
        <div className="container">
          <ul className="ib-stats__list" data-stagger>
            {figures.map((f) => (
              <li key={f.value}>
                <strong data-count={f.count}>{f.value}</strong>
                <span><a href={f.href} target="_blank" rel="noopener">{f.label}</a></span>
              </li>
            ))}
          </ul>
          <p className="ib-stats__note" data-reveal>
            Source: <a href={IB_FACTS} target="_blank" rel="noopener">ibo.org</a>, checked {IB_FIGURES_CHECKED}. The university recognition applies to the IB Diploma Programme, which AAEMS does not offer; it is noted here only to show the standing of the organisation whose primary programme we have adopted.
          </p>
        </div>
      </section>

      {/* Why it fits */}
      <section className="section ib-fits surface-ivory" id="why-it-fits" aria-labelledby="fits-title">
        <div className="container">
          <SectionHead
            id="fits-title"
            eyebrow="The Heart of It"
            title={
              <>
                Why It Fits What We <em>Already Believe.</em>
              </>
            }
            lead="The IB names ten attributes of a learner. Our tradition named them first. When we read the IB’s aims beside the sources that shape this school, we did not find a foreign idea we would have to adapt to — we found our own convictions, stated in a language the world shares."
          />
          <div className="ib-pairs">
            {pairings.map((p, i) => (
              <article className="ib-pair" key={p.title}>
                <div className="ib-pair__ib" data-reveal>
                  <div className="ib-pair__top">
                    <span className="ib-pair__icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{p.icon}</svg>
                    </span>
                    <span className="ib-pair__num" aria-hidden="true">{String(i + 1).padStart(2, "0")} / 03</span>
                  </div>
                  <h3>{p.title}</h3>
                  <p className="ib-pair__label">The IB says</p>
                  <p>{p.ib}</p>
                </div>
                <span className="ib-pair__link" aria-hidden="true">&amp;</span>
                <figure className="ib-pair__ours" data-reveal style={delay(150)}>
                  <p className="ib-pair__label">Our tradition says</p>
                  <blockquote>{p.quote}</blockquote>
                  <figcaption>{p.source}</figcaption>
                </figure>
              </article>
            ))}
          </div>
          <p className="ib-fits__close" data-reveal>
            We are a school rooted in faith. The Primary Years Programme is the framework through which our children learn; the values in which they learn are ours, and every family is welcome here. That is the combination we were looking for, and we did not find it anywhere else.
          </p>
        </div>
      </section>

      {/* Why for these children */}
      <section className="section ib-access surface-sage" id="access" aria-labelledby="access-title">
        <div className="container">
          <SectionHead
            id="access-title"
            eyebrow="Access"
            title={
              <>
                Why for <em>These Children.</em>
              </>
            }
            lead="The best education in the world is mostly reserved for those who can pay for it. We think that is a failure of imagination, not of economics."
          />
          <div className="ib-access__grid">
            <div className="ib-access__media">
              <div className="ib-access__frame frame" data-reveal="wipe">
                <Photo name="newspaper-cutting" sizes="(min-width: 900px) 34vw, 92vw" parallax />
              </div>
              <div className="ib-access__inset frame" data-reveal="wipe" style={delay(250)}>
                <Photo name="newspapers-group" sizes="(min-width: 900px) 16vw, 40vw" />
              </div>
            </div>
            <div className="ib-access__text">
              <p className="lead" data-reveal>
                In India the IB is almost entirely a programme for the wealthy, in the big cities. We intend to show that it does not have to be.
              </p>
              <p data-reveal>
                Our commitment is simple: an IB education at a fee a family in Akkalkuwa can afford. We do not get there by cutting what matters — teacher training and teacher pay are protected. We get there the way Jamia Islamia Ishaatul Uloom has always worked: through the support of the Trust and of those who share its purpose, so that what a family pays is not what the education costs.
              </p>
              <p data-reveal>
                The PYP works in ordinary places. Akkalkuwa is an ordinary place.
              </p>
              <p className="ib-access__last" data-reveal>
                And it gives us something harder to measure: a child from Akkalkuwa who has spent five years as an inquirer, a thinker and a communicator walks into Grade 6 — and into the rest of life — believing that where you are born does not decide what you can become.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What it means for your child */}
      <section className="section ib-practice surface-forest-deep" id="in-practice" aria-labelledby="practice-title">
        <div className="container">
          <SectionHead
            id="practice-title"
            eyebrow="In Practice"
            title={
              <>
                What It Means for <em>Your Child.</em>
              </>
            }
            lead="The PYP is being offered in Grades 1–5 on a trial basis during candidacy. Here is what changes in the classroom, and what does not."
          />
          <div className="ib-practice__grid">
            <PracticeColumn
              id="practice-changes"
              kicker="i."
              title={
                <>
                  What <em>changes</em>
                </>
              }
              items={changes}
              kind="change"
            />
            <PracticeColumn
              id="practice-stays"
              kicker="ii."
              title={
                <>
                  What <em>stays</em>
                </>
              }
              items={stays}
              kind="stay"
            />
          </div>
        </div>
      </section>

      {/* What it means for our teachers */}
      <section className="section ib-teachers surface-ivory" id="teachers" aria-labelledby="teachers-title">
        <div className="container ib-teachers__grid">
          <div className="ib-teachers__text">
            <p className="eyebrow" data-reveal>
              Our Teachers
            </p>
            <h2 id="teachers-title" data-split>
              What It Means for <em>Our Teachers.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              The IB cannot be bought or installed. It exists only in teachers who have learned to teach this way.
            </p>
            <p data-reveal style={delay(160)}>
              Almost every teacher at AAEMS was new to the PYP when we began, and we chose to see that as the point rather than the problem: a school that develops its own teachers into people capable of running quality institutions anywhere is building something larger than one campus.
            </p>
            <p data-reveal style={delay(200)}>
              That is why professional development is protected in our budget, why our leadership team treats teacher growth as part of its own job, and why we recruit across India and abroad for people who would rather build a school than inherit one. If that describes you, read our{" "}
              <a className="text-link" href="/careers">
                Careers page
              </a>
              .
            </p>
          </div>
          <div className="ib-teachers__media">
            <div className="ib-teachers__frame frame" data-reveal="wipe">
              <Photo name="values-caring" sizes="(min-width: 900px) 46vw, 92vw" position="50% 30%" parallax />
            </div>
          </div>
        </div>
      </section>

      {/* Where we are */}
      <section className="section ib-journey surface-ivory-2" id="where-we-are" aria-labelledby="journey-title">
        <Editorial
          id="journey-title"
          eyebrow="The Journey"
          title={
            <>
              Where <em>We Are.</em>
            </>
          }
          aside={
            <img
              className="ib-journey__logo"
              src="/images/ib-pyp-candidacy.png"
              alt="IB Primary Years Programme – In Candidacy"
              width={1116}
              height={300}
              loading="lazy"
              decoding="async"
              data-reveal
              style={delay(150)}
            />
          }
        >
          <p className="lead" data-reveal>
            AAEMS became a Candidate School
            <Ast /> for the Primary Years Programme in October 2026. Candidacy is the period in which a school implements the programme under the IB’s guidance, trains its teachers, builds its policies and practices, and is visited and evaluated by the IB before a decision on authorization is made.
          </p>
          <p className="callout" data-reveal>
            During this period the PYP is not being offered under authorized status but only on a trial basis, as a candidate school. Candidate status gives no guarantee that authorization will be granted. We say this plainly because it is true, and because a school that asks its children to be principled should be principled about its own status.
          </p>
          <ol className="ib-steps" aria-label="The road to IB authorization" data-reveal>
            {steps.map((step, i) => (
              <li key={step.t} className={`ib-steps__item is-${step.state}`}>
                <span className="ib-steps__dot" aria-hidden="true">{step.state === "done" ? "✓" : i + 1}</span>
                <div>
                  <p className="ib-steps__title">
                    {step.t}
                    {step.state === "now" ? <span className="ib-steps__here">We are here</span> : null}
                  </p>
                  <p className="ib-steps__text">{step.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <p data-reveal>
            What we can promise is the work: an experienced PYP leadership team, teachers in sustained training, and a programme already running in Grades 1–5 that you are welcome to come and see.
          </p>
        </Editorial>
      </section>

      {/* The questions parents ask */}
      <section className="section ib-questions surface-ivory" id="questions" aria-labelledby="questions-title">
        <div className="container">
          <SectionHead
            id="questions-title"
            eyebrow="Honest Questions"
            title={
              <>
                The Questions <em>Parents Ask.</em>
              </>
            }
          />
          <Faq items={questions} />
        </div>
      </section>

      {/* Closing */}
      <section className="section quote-band ib-closing surface-forest" aria-label="One community at a time">
        <GrowthMark className="quote-band__mark" ring />
        <div className="container">
          <figure>
            <p className="eyebrow" data-reveal>
              One Community at a Time
            </p>
            <blockquote data-split>“…and made you peoples and tribes so that you may come to know one another.”</blockquote>
            <figcaption data-reveal>The Qur’an, 49:13</figcaption>
          </figure>
          <p className="quote-band__after" data-reveal>
            The IB wants children who recognise their common humanity. So do we. We are building a school in Akkalkuwa where that recognition begins — one classroom, one community at a time.
          </p>
          <div className="quote-band__actions" data-reveal style={delay(120)}>
            <a className="btn btn--gold" href="/academics#primary" data-magnetic>
              See the Primary Years Programme <Icon name="arrow" />
            </a>
            <a className="btn btn--ghost-light" href="/book-a-visit" data-magnetic>
              Book a Campus Visit <Icon name="arrow" />
            </a>
          </div>
        </div>
      </section>

      <SiteScripts />
    </>
  );
}
