import type { Metadata } from "next";
import { Ast, Cta, PageHero, Rows, SectionHead, delay } from "@/components/Blocks";
import Icon, { Khatam } from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";

export const metadata: Metadata = {
  title: "Academics",
  description:
    "Academics at AAEMS: Grades 1–5 in candidacy for the IB Primary Years Programme; Grades 6–10 following the Maharashtra State Board.",
  alternates: { canonical: "/academics" },
  openGraph: { url: "/academics", title: "Academics — Ali Allana English Medium School" },
};

const pypPillars = [
  {
    title: "Inquiry-Led",
    text: "Students construct meaning through structured, guided, and open inquiry — not passive absorption.",
  },
  {
    title: "Transdisciplinary",
    text: "Six themes connect learning to real-world issues that reach across subject boundaries.",
  },
  {
    title: "Concept-Driven",
    text: "Big concepts such as form, function, causation, and responsibility anchor learning at every age.",
  },
  {
    title: "Action",
    text: "Learning is meant to lead somewhere — to thoughtful, responsible action in school and at home.",
  },
];

const themes = [
  {
    title: "Who We Are",
    text: "An inquiry into human nature — beliefs, values, health, relationships, and what it means to live in communities.",
  },
  {
    title: "Where We Are in Place and Time",
    text: "Exploring history, personal histories, migration, journeys, and our connections to the world across time.",
  },
  {
    title: "How We Express Ourselves",
    text: "Discovering how ideas, beliefs, and creativity are expressed and valued across cultures and disciplines.",
  },
  {
    title: "How the World Works",
    text: "Natural and human-made systems — how they function, their impacts, and how we interact with them.",
  },
  {
    title: "How We Organise Ourselves",
    text: "Human-made systems and communities — organisations, social decision-making, and economic activity.",
  },
  {
    title: "Sharing the Planet",
    text: "Rights and responsibilities in the struggle to share finite resources — communities, relationships, and opportunity.",
  },
];

const approaches = [
  {
    title: "Wonder-Led Inquiry",
    text: "A unit of inquiry begins not with a textbook but with a provocation — a photograph, a question, a real-world problem — designed to spark genuine curiosity.",
  },
  {
    title: "Collaborative Construction",
    text: "Students learn alongside and from each other. Collaborative tasks, group inquiry, and peer reflection are part of how lessons are planned.",
  },
  {
    title: "Concept-Anchored Learning",
    text: "Rather than isolated facts, we anchor learning to powerful, transferable concepts — so students can make meaning across disciplines and apply learning in new contexts.",
  },
  {
    title: "Values-Integrated",
    text: "Character education is not a separate class at AAEMS — it runs through every subject, every project, every conversation between teacher and student.",
  },
];

const secondaryPoints = [
  "Maharashtra State Board curriculum, taught in English",
  "Preparation for the Std 10 board examination",
  "Day scholars and boarders learn together",
  "Sports clubs and co-curricular activities alongside academics",
];

const languagePoints = [
  "English medium in every grade",
  "Hindi and Marathi are taught; Urdu is offered as an optional additional language",
  "Co-educational in all grades",
  "Hostels for boys and girls from Std 6",
];

const attributes = [
  "Inquirers",
  "Knowledgeable",
  "Thinkers",
  "Communicators",
  "Principled",
  "Open-minded",
  "Caring",
  "Risk-takers",
  "Balanced",
  "Reflective",
];

export default function AcademicsPage() {
  return (
    <>
      <PageHero
        crumb="Academics"
        eyebrow="Academics at AAEMS"
        title={
          <>
            Learning with <em>Understanding.</em>
          </>
        }
        lead="Inquiry in the primary years, the Maharashtra State Board in the secondary years — and character throughout."
        image="values-caring"
        imagePosition="50% 18%"
        actions={[
          { label: "The Primary Years", href: "#primary" },
          { label: "The Secondary Years", href: "#secondary", variant: "ghost" },
        ]}
      />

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
          <ol className="acad-jump" aria-label="The two stages">
            <li data-reveal>
              <span className="acad-jump__num numeral" aria-hidden="true">
                I
              </span>
              <a className="acad-jump__link" href="#primary">
                The Primary Years <Icon name="arrow" />
              </a>
              <p className="acad-jump__meta">
                Grades 1–5 · IB PYP Candidate School
                <Ast />
              </p>
            </li>
            <li data-reveal style={delay(120)}>
              <span className="acad-jump__num numeral" aria-hidden="true">
                II
              </span>
              <a className="acad-jump__link" href="#secondary">
                The Secondary Years <Icon name="arrow" />
              </a>
              <p className="acad-jump__meta">Grades 6–10 · Maharashtra State Board</p>
            </li>
          </ol>
        </div>
      </section>

      {/* The Primary Years */}
      <section className="section acad-primary surface-forest-deep" id="primary" aria-labelledby="primary-title">
        <Khatam className="acad-primary__mark" ring />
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
                <Photo
                  name="primary-years"
                  alt="Primary years students reading and working together at a table"
                  sizes="(min-width: 900px) 38vw, 92vw"
                  position="50% 30%"
                  parallax
                />
              </div>
            </div>
          </div>

          <ul className="acad-pillars" aria-label="How the Primary Years Programme works" data-stagger>
            {pypPillars.map((p, i) => (
              <li key={p.title}>
                <span className="numeral" aria-hidden="true">
                  {["i.", "ii.", "iii.", "iv."][i]}
                </span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ul>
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
          <ol className="acad-themes">
            {themes.map((t, i) => (
              <li key={t.title} data-reveal style={delay((i % 2) * 120)}>
                <span className="acad-themes__num numeral" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </div>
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
          <div className="acad-teach__grid">
            <div className="acad-teach__media">
              <div className="acad-teach__frame frame" data-reveal="wipe">
                <Photo
                  name="group-study"
                  alt="Students reading and inquiring in a thoughtful learning environment"
                  sizes="(min-width: 900px) 36vw, 92vw"
                  parallax
                />
              </div>
            </div>
            <div className="acad-teach__list">
              <Rows items={approaches} compact />
            </div>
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

          <div className="acad-stage">
            <div className="acad-stage__media">
              <div className="acad-stage__frame frame" data-reveal="wipe">
                <Photo name="activity-robotics" sizes="(min-width: 900px) 46vw, 92vw" position="50% 35%" parallax />
              </div>
            </div>
            <article className="acad-stage__text" aria-labelledby="secondary-stage-title">
              <p className="eyebrow" data-reveal>
                Maharashtra State Board
              </p>
              <h3 id="secondary-stage-title" data-split>
                Grades 6 – 10
              </h3>
              <p className="acad-meta" data-reveal style={delay(100)}>
                Ages 11 – 16
              </p>
              <p data-reveal style={delay(140)}>
                Our secondary school builds the knowledge and study habits students need for the board examination — and the character to use that knowledge well.
              </p>
              <ul className="ticks" data-reveal style={delay(180)}>
                {secondaryPoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          </div>

          <article className="acad-across" id="languages" aria-labelledby="languages-title">
            <div className="acad-across__head">
              <p className="eyebrow" data-reveal>
                Across the School
              </p>
              <h3 id="languages-title" data-split>
                Languages <em>&amp; Character</em>
              </h3>
              <p className="acad-meta" data-reveal style={delay(100)}>
                Grades 1 – 10
              </p>
            </div>
            <p className="acad-across__text" data-reveal style={delay(120)}>
              English is the medium of instruction throughout. Character is not a separate subject — it runs through lessons, routines, and the way adults and children treat one another.
            </p>
            <ul className="ticks acad-across__list" data-reveal style={delay(180)}>
              {languagePoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* The IB learner profile */}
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
          <ol className="acad-wall" aria-label="The ten IB learner profile attributes" data-stagger>
            {attributes.map((a, i) => (
              <li key={a}>
                <span className="acad-wall__num numeral" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="acad-wall__word">{a}</span>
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
