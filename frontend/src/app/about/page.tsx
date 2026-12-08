import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import type { CSSProperties, ReactNode } from "react";
import { Ast, Cta, FactsBand, SectionHead, delay } from "@/components/Blocks";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import WelcomeHero from "@/components/WelcomeHero";
import Philosophy from "@/sections/home/Philosophy";
import VisionMission from "@/sections/home/VisionMission";

export const metadata: Metadata = pageMeta("/about", "About Us", "About Ali Allana English Medium School, Akkalkuwa: a school of Jamia Islamia Ishaatul Uloom for Grades 1 to 10, rooted in faith and built on character.");

/* Line drawings (24×24) for the cards */
const icon = {
  integrity: <><circle cx="12" cy="12" r="8.5" /><path d="M12 5.5 14 12l-2 6.5-2-6.5 2-6.5Z" /></>,
  wisdom: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" /><path d="M12 6.5v13" /></>,
  global: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.3 2.3 3.5 5.2 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.2-3.5-8.5S9.7 5.8 12 3.5Z" /></>,
  compassion: <path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10Z" />,
  student: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7" /></>,
  excellence: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z" />,
  community: <><circle cx="8" cy="9" r="2.8" /><circle cx="16" cy="9" r="2.8" /><path d="M3 19c0-2.8 2.2-5 5-5s5 2.2 5 5" /><path d="M11 19c0-2.8 2.2-5 5-5s5 2.2 5 5" /></>,
};
const Glyph = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

const beliefs = [
  {
    title: "Moral Integrity",
    icon: icon.integrity,
    text: "We believe education without ethics is incomplete. Every programme, every interaction is designed to strengthen a student's moral compass and sense of responsibility to others.",
  },
  {
    title: "Wisdom & Reflection",
    icon: icon.wisdom,
    text: "Knowledge is only the beginning. We teach students to sit with difficult questions, to think across disciplines, and to develop the wisdom that comes from deep reflection.",
  },
  {
    title: "Global Responsibility",
    icon: icon.global,
    text: "Our students are citizens of both their community and the world. A globally minded curriculum gives them the perspective to understand and engage with complex global issues.",
  },
  {
    title: "Compassionate Action",
    icon: icon.compassion,
    text: "Service is not an add-on — it is a core outcome. We cultivate in students the habit of looking outward, contributing to their communities with both skill and heart.",
  },
];

const convictions = [
  {
    title: "Faith & Knowledge",
    text: "We hold that rigorous academics and deep spiritual grounding are not opposing forces — they are complementary paths to wisdom.",
  },
  {
    title: "Inquiry-Led Learning",
    text: "Through inquiry-led teaching, we cultivate students who ask meaningful questions — not just students who produce correct answers.",
  },
  {
    title: "Principled Action",
    text: "Above all, we measure our success by the quality of character our students carry into the world — not only by grades or accolades.",
  },
];

const leadership = [
  {
    title: "Student at the Centre",
    icon: icon.student,
    text: "Every policy, every programme, every hire is evaluated against one question: does this serve our students' holistic development? The student is not the recipient of education — they are its agent.",
  },
  {
    title: "Excellence Without Exception",
    icon: icon.excellence,
    text: "We do not accept the idea that values-based education means lower academic standards. We hold ourselves to demanding standards, in the classroom and beyond it — because our students deserve that.",
  },
  {
    title: "Community as Classroom",
    icon: icon.community,
    text: "AAEMS does not exist in isolation. We want learning to reach beyond the school gate, into the life of the community — because we believe the most powerful learning happens at the intersection of knowledge and real life.",
  },
];

export default function AboutPage() {
  return (
    <>
      <WelcomeHero
        crumb="About Us"
        eyebrow="About AAEMS"
        title={
          <>
            Our Story <em>&amp; Purpose.</em>
          </>
        }
        lead="A school built on faith, driven by a vision of excellence — and committed to raising the next generation of principled, globally aware leaders."
        image="main-building"
        imagePosition="45% 50%"
        caption="The main building, Akkalkuwa"
        actions={[
          { label: "Vision & Mission", href: "#vision" },
          { label: "Book a Campus Visit", href: "/book-a-visit", ghost: true },
        ]}
      />

      <FactsBand />

      {/* Who we are */}
      <section className="section story surface-ivory" id="story" aria-labelledby="story-title">
        <div className="container grid-12 story__grid">
          <div className="story__media">
            <div className="story__img-main frame" data-reveal="wipe">
              <Photo name="facade-sunlit" sizes="(min-width: 960px) 44vw, 92vw" parallax />
            </div>
            <div className="story__img-inset frame" data-reveal="wipe" style={delay(250)}>
              <Photo name="boy-reading-book" alt="A student reading" sizes="(min-width: 960px) 24vw, 48vw" position="62% 40%" />
            </div>
            <p className="story__badge" data-reveal style={delay(400)}>
              <span className="numeral">A school of</span> Jamia Islamia Ishaatul Uloom, Akkalkuwa
            </p>
          </div>

          <div className="story__text">
            <p className="eyebrow" data-reveal>
              Who We Are
            </p>
            <h2 id="story-title" data-split>
              A Legacy of Learning, <em>A Vision for Tomorrow.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              Ali Allana English Medium School (AAEMS) was founded on the conviction that the highest ideals of faith and the highest standards of education are not in conflict — they are, in fact, inseparable.
            </p>
            <p data-reveal style={delay(160)}>
              The school is part of Jamia Islamia Ishaatul Uloom, Akkalkuwa, a trust that has served education for close to half a century and is now extending that service to quality school education.
            </p>
            <figure className="story__quote" data-reveal style={delay(180)}>
              <blockquote>&ldquo;My Lord, increase me in knowledge.&rdquo;</blockquote>
              <figcaption>The Qur&rsquo;an, 20:114</figcaption>
            </figure>
            <p data-reveal style={delay(200)}>
              AAEMS is an English-medium, co-educational school for Grades 1 to 10 in Akkalkuwa, Nandurbar district. Our primary grades (1–5) are in candidacy for the IB Primary Years Programme — AAEMS is a Candidate School
              <Ast /> for the Primary Years Programme — and Grades 6–10 follow the Maharashtra State Board.
            </p>
            <ul className="chips" data-reveal style={delay(240)}>
              <li>
                IB PYP Candidate School
                <Ast />
              </li>
              <li>Grades 1–10</li>
              <li>Co-Ed School</li>
              <li>Akkalkuwa, Nandurbar</li>
            </ul>
            <a className="link-arrow" href="/why-ib" data-reveal style={delay(280)}>
              Why we chose the IB <Icon name="arrow" />
            </a>
          </div>
        </div>
      </section>

      <VisionMission id="vision" link={false} />

      {/* Message from the Director (Launch Handbook H4): published without a photograph for now */}
      <section className="section director surface-ivory" id="director" aria-labelledby="director-title">
        <div className="container director__inner">
          <p className="eyebrow" data-reveal>From the Director</p>
          <h2 id="director-title" data-split>
            A message from <em>the Director</em>
          </h2>
          <div className="director__text" data-reveal>
            <p className="lead">Assalamu alaikum (peace be with you), and welcome to Ali Allana English Medium School.</p>
            <p>
              For close to half a century, Jamia Islamia Ishaatul Uloom has served the people of Akkalkuwa through education. This school carries that service into the school years, when a child&rsquo;s habits of mind and character are formed.
            </p>
            <p>
              We hold a simple conviction: a child in a small town deserves the same quality of schooling as a child anywhere in the world. Our students learn by asking questions, thinking for themselves and putting what they learn to use. In the primary grades we are working with the inquiry-based framework of the IB Primary Years Programme, as a Candidate School
              <Ast />. In the senior grades we prepare students thoroughly for the Maharashtra State Board examinations.
            </p>
            <p>
              Knowledge alone is not our aim. Our school is rooted in faith, and we want every student to leave us truthful, responsible and ready to serve: not only capable, but principled.
            </p>
            <p>
              We also believe that quality should not depend on what a family can pay. With the support of the Trust and those who share its purpose, what a family pays here is not what the education costs.
            </p>
            <p>
              A strong nation is built one community at a time, and a community is built in its schools. We are grateful to the parents and teachers who are building this one with us. Come and see the school for yourself. You will be welcome.
            </p>
            <p className="director__sign">
              <strong>Javed Khan</strong>
              <span>Director, International Schools Division, Jamia Islamia Ishaatul Uloom</span>
              <span>Head of School, Ali Allana English Medium School</span>
            </p>
          </div>
        </div>
      </section>

      <Philosophy />

      {/* What we believe in */}
      <section className="section surface-ivory-2" id="beliefs" aria-labelledby="beliefs-title">
        <div className="container">
          <SectionHead
            id="beliefs-title"
            eyebrow="Character Development"
            title={
              <>
                What We <em>Believe In.</em>
              </>
            }
            lead="Our approach to education is built on four interconnected pillars — each reinforcing the others, each essential to the whole person we aim to develop."
          />
          <ul className="ab-cards">
            {beliefs.map((b, i) => (
              <li key={b.title} className="ab-card" data-reveal style={delay(i * 90)}>
                <span className="ab-card__icon"><Glyph d={b.icon} /></span>
                <span className="ab-card__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Three convictions */}
      <section className="section surface-sage" aria-label="Our convictions">
        <div className="container">
          <ul className="convictions convictions--cards">
            {convictions.map((c, i) => (
              <li key={c.title} data-reveal style={delay(i * 120)}>
                <span className="numeral" aria-hidden="true">
                  {["i.", "ii.", "iii."][i]}
                </span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Leadership approach */}
      <section className="section surface-forest-deep" id="leadership" aria-labelledby="leadership-title">
        <div className="container">
          <SectionHead
            id="leadership-title"
            eyebrow="Leadership Approach"
            title={
              <>
                How We Lead <em>the Learning.</em>
              </>
            }
            lead="Every decision at AAEMS — from how we structure classrooms to how we schedule the day — flows from our three-part commitment to our students."
          />
          <ol className="ab-lead">
            {leadership.map((l, i) => (
              <li key={l.title} className="ab-lead__item" data-reveal style={{ ...delay(i * 110), "--i": i } as CSSProperties}>
                <span className="ab-lead__icon"><Glyph d={l.icon} /></span>
                <span className="ab-lead__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{l.title}</h3>
                <p>{l.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Cta
        eyebrow="Join Our Community"
        title={
          <>
            Come and See It <em>for Yourself.</em>
          </>
        }
        text="The best way to understand AAEMS is to walk through its gates, meet its people, and feel the energy of its campus. We welcome you."
        actions={[
          { label: "Admissions", href: "/admissions" },
          { label: "Schedule a Visit", href: "/book-a-visit" },
        ]}
        image="flag-avenue"
        imagePosition="50% 50%"
      />
      <SiteScripts />
    </>
  );
}
