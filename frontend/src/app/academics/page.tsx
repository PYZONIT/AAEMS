import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { Ast, Cta, SectionHead, delay } from "@/components/Blocks";
import Icon, { GrowthMark } from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import { attributes, glyphs } from "@/data/learnerProfile";
import type { ImageKey } from "@/data/images";
import GradePath from "@/sections/home/GradePath";

export const metadata: Metadata = {
  title: "Academics",
  description:
    "Academics at AAEMS: Grades 1–5 in candidacy for the IB Primary Years Programme; Grades 6–10 following the Maharashtra State Board.",
  alternates: { canonical: "/academics" },
  openGraph: { url: "/academics", title: "Academics — Ali Allana English Medium School" },
};

/* Line drawings, 24×24 */
const I = {
  question: <><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6" /><path d="M12 16.6v.1" /></>,
  web: <><circle cx="12" cy="5.5" r="2" /><circle cx="5" cy="17" r="2" /><circle cx="19" cy="17" r="2" /><path d="M11 7.3 6 15.3M13 7.3l5 8M7 17h10" /></>,
  bulb: <><path d="M9 17.5h6M10 20.5h4" /><path d="M12 3.5a6 6 0 0 0-3.6 10.8c.4.3.6.8.6 1.3v1.9h6v-1.9c0-.5.2-1 .6-1.3A6 6 0 0 0 12 3.5Z" /></>,
  hand: <><path d="M5 13.5 9 9.5l3 3 7-7" /><path d="M14 5.5h5v5" /><path d="M4 19.5h16" /></>,
  people: <><circle cx="8" cy="9" r="2.8" /><circle cx="16" cy="9" r="2.8" /><path d="M3 19c0-2.8 2.2-5 5-5s5 2.2 5 5" /><path d="M11 19c0-2.8 2.2-5 5-5s5 2.2 5 5" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  palette: <><path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.4-1.2-1.7-1.2-2.8 0-.9.7-1.5 1.6-1.5h2.3a4 4 0 0 0 4-4c0-3.9-3.8-7-8.5-7Z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7.5" r="1" /><circle cx="14.5" cy="7.5" r="1" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6 6l1.8 1.8M16.2 16.2 18 18M6 18l1.8-1.8M16.2 7.8 18 6" /></>,
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  leaf: <><path d="M12 20v-8" /><path d="M12 12c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7Z" /><path d="M12 14c0-4 2.2-6.5 6.5-6.5 0 4-2.2 6.5-6.5 6.5Z" /></>,
  spark: <path d="M12 3.5 13.8 10.2 20.5 12l-6.7 1.8L12 20.5l-1.8-6.7L3.5 12l6.7-1.8L12 3.5Z" />,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  heart: <path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10Z" />,
  book: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" /><path d="M12 6.5v13" /></>,
  exam: <><rect x="5" y="3.5" width="14" height="17" rx="1.5" /><path d="m8.5 9 1.5 1.5 3-3M8.5 15h7" /></>,
  home: <><path d="M3.5 10.5 12 4l8.5 6.5" /><path d="M5.5 9v10.5h13V9" /><path d="M10 19.5v-5h4v5" /></>,
  ball: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.4 3.8 5.2 3.8 8.5s-1.3 6.1-3.8 8.5M12 3.5C9.5 5.9 8.2 8.7 8.2 12s1.3 6.1 3.8 8.5" /></>,
  chat: <><path d="M4 5.5h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-4 3v-3H4A1.5 1.5 0 0 1 2.5 13V7A1.5 1.5 0 0 1 4 5.5Z" /><path d="M19 9.5h.5A1.5 1.5 0 0 1 21 11v5.5a1.5 1.5 0 0 1-1.5 1.5h-.5v2.5L15.5 18H11" /></>,
  coed: <><circle cx="8" cy="7.5" r="2.5" /><circle cx="16" cy="7.5" r="2.5" /><path d="M5 20v-4.5a3 3 0 0 1 6 0V20M13 20v-4.5a3 3 0 0 1 6 0V20" /></>,
};
const G = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

/* The hero's photo "portfolio" */
const portfolio: { image: ImageKey; label: string; position?: string }[] = [
  { image: "primary-years", label: "Read", position: "50% 30%" },
  { image: "activity-robotics", label: "Build", position: "50% 40%" },
  { image: "values-caring", label: "Inquire", position: "50% 25%" },
];

const pypPillars = [
  { title: "Inquiry-Led", icon: I.question, text: "Students construct meaning through structured, guided, and open inquiry — not passive absorption." },
  { title: "Transdisciplinary", icon: I.web, text: "Six themes connect learning to real-world issues that reach across subject boundaries." },
  { title: "Concept-Driven", icon: I.bulb, text: "Big concepts such as form, function, causation, and responsibility anchor learning at every age." },
  { title: "Action", icon: I.hand, text: "Learning is meant to lead somewhere — to thoughtful, responsible action in school and at home." },
];

/* `ask` is an example of a question a child might bring to the theme — an illustration, not a set unit */
const themes = [
  { title: "Who We Are", icon: I.people, tone: "mint", ask: "What makes a good friend?", text: "An inquiry into human nature — beliefs, values, health, relationships, and what it means to live in communities." },
  { title: "Where We Are in Place and Time", icon: I.clock, tone: "sand", ask: "How did my grandparents live when they were my age?", text: "Exploring history, personal histories, migration, journeys, and our connections to the world across time." },
  { title: "How We Express Ourselves", icon: I.palette, tone: "lilac", ask: "How can a story make people feel something?", text: "Discovering how ideas, beliefs, and creativity are expressed and valued across cultures and disciplines." },
  { title: "How the World Works", icon: I.gear, tone: "sky", ask: "Where does the rain come from?", text: "Natural and human-made systems — how they function, their impacts, and how we interact with them." },
  { title: "How We Organise Ourselves", icon: I.grid, tone: "peach", ask: "How does food get from the farm to our plate?", text: "Human-made systems and communities — organisations, social decision-making, and economic activity." },
  { title: "Sharing the Planet", icon: I.leaf, tone: "teal", ask: "How can we use less water at school?", text: "Rights and responsibilities in the struggle to share finite resources — communities, relationships, and opportunity." },
];

const approaches = [
  { title: "Wonder-Led Inquiry", icon: I.spark, text: "A unit of inquiry begins not with a textbook but with a provocation — a photograph, a question, a real-world problem — designed to spark genuine curiosity." },
  { title: "Collaborative Construction", icon: I.people, text: "Students learn alongside and from each other. Collaborative tasks, group inquiry, and peer reflection are part of how lessons are planned." },
  { title: "Concept-Anchored Learning", icon: I.link, text: "Rather than isolated facts, we anchor learning to powerful, transferable concepts — so students can make meaning across disciplines and apply learning in new contexts." },
  { title: "Values-Integrated", icon: I.heart, text: "Character education is not a separate class at AAEMS — it runs through every subject, every project, every conversation between teacher and student." },
];

const secondaryPoints = [
  { icon: I.book, text: "Maharashtra State Board curriculum, taught in English" },
  { icon: I.exam, text: "Preparation for the Std 10 board examination" },
  { icon: I.home, text: "Day scholars and boarders learn together" },
  { icon: I.ball, text: "Sports clubs and co-curricular activities alongside academics" },
];

const languagePoints = [
  { icon: I.chat, text: "English medium in every grade" },
  { icon: I.book, text: "Hindi and Marathi are taught; Urdu is offered as an optional additional language" },
  { icon: I.coed, text: "Co-educational in all grades" },
  { icon: I.home, text: "Hostels for boys and girls from Std 6" },
];

export default function AcademicsPage() {
  return (
    <>
      {/* Hero: words on the left, a fanned "portfolio" of learning on the right */}
      <section className="acx-hero" data-page-hero>
        <div className="container acx-hero__grid">
          <div className="acx-hero__copy">
            <nav className="crumbs" aria-label="Breadcrumb" data-intro>
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Academics</span>
            </nav>
            <p className="eyebrow" data-intro>Academics at AAEMS</p>
            <h1 className="acx-hero__title" data-split>
              Learning with <em>Understanding.</em>
            </h1>
            <p className="acx-hero__lead" data-intro>
              Inquiry in the primary years, the Maharashtra State Board in the secondary years — and character throughout.
            </p>
            <div className="acx-hero__stages" data-intro>
              <a href="#primary">
                <span className="acx-hero__stage-num">01</span>
                <span>
                  <strong>Primary Years</strong>
                  <span>Grades 1–5 · IB PYP Candidate School<span className="acx-hero__ast" aria-hidden="true">*</span></span>
                </span>
                <Icon name="arrow" />
              </a>
              <a href="#secondary">
                <span className="acx-hero__stage-num">02</span>
                <span>
                  <strong>Secondary Years</strong>
                  Grades 6–10 · Maharashtra State Board
                </span>
                <Icon name="arrow" />
              </a>
            </div>
          </div>
          <div className="acx-fan" aria-hidden="true">
            {portfolio.map((p, i) => (
              <figure key={p.label} className="acx-fan__card" style={{ "--i": i } as CSSProperties} data-intro>
                <Photo name={p.image} alt="" sizes="(min-width: 900px) 24vw, 60vw" position={p.position} priority={i === 2} />
                <figcaption>{p.label}</figcaption>
              </figure>
            ))}
            <GrowthMark className="acx-fan__mark" />
          </div>
        </div>
      </section>

      {/* Two stages, one school */}
      <section className="section acad-intro surface-ivory" id="overview" aria-labelledby="overview-title">
        <div className="container">
          <SectionHead
            id="overview-title"
            eyebrow="Academics at AAEMS"
            title={
              <>
                Two Stages, <em>One School.</em>
              </>
            }
            lead="AAEMS teaches Grades 1 to 10 in English. Our primary grades (1–5) are in candidacy for the IB Primary Years Programme. Our secondary grades (6–10) follow the Maharashtra State Board. Across both, we teach for understanding and for character — not only for examinations."
          />
          <GradePath />
        </div>
      </section>

      {/* The Primary Years */}
      <section className="section acad-primary surface-forest-deep" id="primary" aria-labelledby="primary-title">
        <div className="container">
          <div className="acad-primary__grid">
            <div className="acad-primary__text">
              <p className="eyebrow" data-reveal>
                <span>
                  Grades 1–5 · IB PYP Candidate School
                  <Ast />
                </span>
              </p>
              <h2 id="primary-title" data-split>
                The Primary <em>Years</em>
              </h2>
              <p className="acad-meta" data-reveal style={delay(100)}>
                Grades 1 – 5 <span aria-hidden="true">·</span> Ages 6 – 10
              </p>
              <p className="lead" data-reveal style={delay(140)}>
                Ali Allana English Medium School is a Candidate School
                <Ast /> for the IB Primary Years Programme (PYP). The PYP is a transdisciplinary framework that nurtures the whole child.
              </p>
              <p data-reveal style={delay(180)}>
                During candidacy, the PYP is not being offered under authorized status but only on a trial basis, as a candidate school. Our primary teachers are planning together and building our programme of inquiry, so that students learn how to question, how to connect ideas, and how to act on what they learn.
              </p>
              <img
                className="acad-primary__logo"
                src="/images/ib-pyp-candidacy-rev.png"
                alt="IB Primary Years Programme – In Candidacy"
                width={1116}
                height={300}
                loading="lazy"
                decoding="async"
                data-reveal
                style={delay(220)}
              />
              <div data-reveal style={delay(260)}>
                <a className="btn btn--gold" href="/admissions" data-magnetic>
                  Admissions <Icon name="arrow" />
                </a>
              </div>
            </div>
            <div className="acad-primary__media">
              <div className="acad-primary__frame frame" data-reveal="wipe">
                <Photo name="primary-years" alt="Primary years students reading and working together at a table" sizes="(min-width: 900px) 38vw, 92vw" position="50% 30%" parallax />
              </div>
            </div>
          </div>

          {/* The four pillars as a cycle: each leads into the next, and action leads back to new questions */}
          <div className="acx-cycle">
            <p className="acx-cycle__label" data-reveal>How the PYP works</p>
            <ol className="acx-cycle__list" data-stagger>
              {pypPillars.map((p, i) => (
                <li key={p.title} className="acx-cycle__step">
                  <span className="acx-cycle__icon"><G d={p.icon} /></span>
                  <span className="acx-cycle__num">0{i + 1}</span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ol>
            <p className="acx-cycle__loop" data-reveal>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 4.5v4h-4" />
              </svg>
              Action raises new questions — and the inquiry begins again.
            </p>
          </div>
        </div>
      </section>

      {/* Six transdisciplinary themes */}
      <section className="section acad-themes-sec surface-ivory" id="themes" aria-labelledby="themes-title">
        <div className="container">
          <SectionHead
            id="themes-title"
            eyebrow="The PYP Framework"
            title={
              <>
                Six Transdisciplinary <em>Themes.</em>
              </>
            }
            lead="The PYP organises learning around six transdisciplinary themes — significant and relevant to every student's life."
          />
          <p className="acx-themes-hint" aria-hidden="true">Swipe through the six themes <Icon name="arrow" /></p>
          <ol className="acx-themes">
            {themes.map((t, i) => (
              <li key={t.title} className={`acx-theme acx-theme--${t.tone}`} data-reveal style={delay((i % 3) * 110)}>
                <div className="acx-theme__top">
                  <span className="acx-theme__icon"><G d={t.icon} /></span>
                  <span className="acx-theme__num">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
                <p className="acx-theme__ask">
                  <span>A child might ask</span>
                  “{t.ask}”
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* How we teach */}
      <section className="section acad-teach surface-sage" id="how-we-teach" aria-labelledby="teach-title">
        <div className="container">
          <SectionHead
            id="teach-title"
            eyebrow="Our Teaching Approach"
            title={
              <>
                How <em>We Teach.</em>
              </>
            }
            lead="We are moving our teaching beyond rote memorisation and towards real understanding. This is a journey — one we have begun in our primary grades and are extending, step by step, across the school."
          />
          <div className="acx-teach">
            <div className="acx-teach__media">
              <div className="acad-teach__frame frame" data-reveal="wipe">
                <Photo name="group-study" alt="Students reading and inquiring in a thoughtful learning environment" sizes="(min-width: 900px) 36vw, 92vw" parallax />
              </div>
            </div>
            <ul className="acx-teach__cards">
              {approaches.map((a, i) => (
                <li key={a.title} data-reveal style={delay(i * 90)}>
                  <span className="acx-teach__icon"><G d={a.icon} /></span>
                  <h3>{a.title}</h3>
                  <p>{a.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* The Secondary Years */}
      <section className="section acad-secondary surface-ivory-2" id="secondary" aria-labelledby="secondary-title">
        <div className="container">
          <SectionHead
            id="secondary-title"
            eyebrow="Grades 6–10"
            title={
              <>
                The Secondary <em>Years.</em>
              </>
            }
            lead="From Grade 6, students follow the Maharashtra State Board curriculum, leading to the Std 10 board examination."
          />

          <div className="acx-sec">
            <div className="acx-sec__media">
              <div className="acx-sec__frame frame" data-reveal="wipe">
                <Photo name="robotics" sizes="(min-width: 900px) 46vw, 92vw" position="50% 40%" parallax />
              </div>
              <p className="acx-sec__badge" data-reveal>
                <strong>Grades 6 – 10</strong>
                Ages 11 – 16 · Maharashtra State Board
              </p>
            </div>
            <div className="acx-sec__text">
              <p className="lead" data-reveal>
                Our secondary school builds the knowledge and study habits students need for the board examination — and the character to use that knowledge well.
              </p>
              <ul className="acx-tiles">
                {secondaryPoints.map((p, i) => (
                  <li key={p.text} data-reveal style={delay(i * 80)}>
                    <span><G d={p.icon} /></span>
                    {p.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <article className="acx-across" id="languages" aria-labelledby="languages-title">
            <div className="acx-across__head">
              <p className="eyebrow" data-reveal>Across the School · Grades 1 – 10</p>
              <h3 id="languages-title" data-reveal>
                Languages <em>&amp; Character</em>
              </h3>
              <p data-reveal>
                English is the medium of instruction throughout. Character is not a separate subject — it runs through lessons, routines, and the way adults and children treat one another.
              </p>
            </div>
            <ul className="acx-across__list">
              {languagePoints.map((p, i) => (
                <li key={p.text} data-reveal style={delay(i * 80)}>
                  <span><G d={p.icon} /></span>
                  {p.text}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* The IB learner profile: ten attributes as a cloud of pills */}
      <section className="section acad-profile surface-forest-deep" id="learner-profile" aria-labelledby="profile-title">
        <div className="container">
          <SectionHead
            id="profile-title"
            eyebrow="The IB Learner Profile"
            title={
              <>
                The IB <em>Learner Profile.</em>
              </>
            }
            lead={
              <>
                The IB learner profile represents ten attributes valued by IB World Schools. As a Candidate School
                <Ast /> for the PYP, we are working with these attributes in our primary grades. IB learners strive to be:
              </>
            }
          />
          <ol className="acx-pills" aria-label="The ten IB learner profile attributes" data-stagger>
            {attributes.map(([word, line]) => (
              <li key={word} className="acx-pill" title={line}>
                <span className="acx-pill__icon"><G d={glyphs[word]} /></span>
                <span className="acx-pill__word">{word}</span>
                <span className="acx-pill__line">{line}</span>
              </li>
            ))}
          </ol>
          <p className="acad-profile__credit" data-reveal>
            IB learner profile attributes © International Baccalaureate Organization 2018
          </p>

          <figure className="acad-verse" data-reveal>
            <blockquote>“…and made you peoples and tribes that you may know one another.”</blockquote>
            <figcaption>The Qur’an, 49:13</figcaption>
          </figure>
        </div>
      </section>

      <Cta
        eyebrow="Admissions"
        title={
          <>
            Come and See <em>Learning in Action.</em>
          </>
        }
        text="The best way to understand how we teach is to visit. Meet our teachers, see a classroom, and ask us anything."
        actions={[
          { label: "Admissions", href: "/admissions" },
          { label: "Ask a Question", href: "/contact" },
        ]}
        image="library-reading-room"
        imagePosition="45% 50%"
      />
      <SiteScripts />
    </>
  );
}
