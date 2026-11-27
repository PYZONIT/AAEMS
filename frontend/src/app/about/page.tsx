import type { Metadata } from "next";
import { Ast, Cta, FactsBand, PageHero, Rows, SectionHead, delay } from "@/components/Blocks";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import VisionMission from "@/sections/home/VisionMission";

export const metadata: Metadata = {
  title: "About AAEMS — Our Story & Purpose",
  description:
    "Ali Allana English Medium School is part of Jamia Islamia Ishaatul Uloom, Akkalkuwa — an English-medium, co-educational school for Grades 1 to 10, built on faith and a vision of excellence.",
  alternates: { canonical: "/about" },
  openGraph: { url: "/about", title: "About AAEMS — Our Story & Purpose" },
};

const beliefs = [
  {
    title: "Moral Integrity",
    text: "We believe education without ethics is incomplete. Every programme, every interaction is designed to strengthen a student's moral compass and sense of responsibility to others.",
  },
  {
    title: "Wisdom & Reflection",
    text: "Knowledge is only the beginning. We teach students to sit with difficult questions, to think across disciplines, and to develop the wisdom that comes from deep reflection.",
  },
  {
    title: "Global Responsibility",
    text: "Our students are citizens of both their community and the world. A globally minded curriculum gives them the perspective to understand and engage with complex global issues.",
  },
  {
    title: "Compassionate Action",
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
    text: "Every policy, every programme, every hire is evaluated against one question: does this serve our students' holistic development? The student is not the recipient of education — they are its agent.",
  },
  {
    title: "Excellence Without Exception",
    text: "We do not accept the idea that values-based education means lower academic standards. We hold ourselves to demanding standards, in the classroom and beyond it — because our students deserve that.",
  },
  {
    title: "Community as Classroom",
    text: "AAEMS does not exist in isolation. We want learning to reach beyond the school gate, into the life of the community — because we believe the most powerful learning happens at the intersection of knowledge and real life.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        crumb="About Us"
        eyebrow="About AAEMS"
        title={
          <>
            Our Story <em>&amp; Purpose.</em>
          </>
        }
        lead="A school built on faith, driven by a vision of excellence — and committed to raising the next generation of principled, globally aware leaders."
        image="hero-entrance"
        imagePosition="50% 40%"
        caption="The school entrance, Akkalkuwa"
        actions={[
          { label: "Vision & Mission", href: "#vision" },
          { label: "Book a Campus Visit", href: "/book-a-visit", variant: "ghost" },
        ]}
      />

      <FactsBand />

      {/* Who we are */}
      <section className="section story surface-ivory" id="story" aria-labelledby="story-title">
        <div className="container grid-12 story__grid">
          <div className="story__media">
            <div className="story__img-main frame" data-reveal="wipe">
              <Photo name="ali-allana" sizes="(min-width: 960px) 44vw, 92vw" parallax />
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

      {/* What we believe in */}
      <section className="section surface-ivory" aria-labelledby="beliefs-title">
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
          <Rows items={beliefs} />
        </div>
      </section>

      {/* Three convictions */}
      <section className="section surface-sage" aria-label="Our convictions">
        <div className="container">
          <ul className="convictions">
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
          <Rows items={leadership} />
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
        image="hero-3"
        imagePosition="70% 50%"
      />
      <SiteScripts />
    </>
  );
}
