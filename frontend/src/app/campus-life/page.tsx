import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { Cta, SectionHead, delay } from "@/components/Blocks";
import Gallery from "@/components/Gallery";
import Icon, { GrowthMark } from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import type { ImageKey } from "@/data/images";
import { getGallery } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Campus Life — Learning Beyond the Classroom",
  description:
    "Student life at AAEMS, Akkalkuwa: archery, boxing, swimming, robotics, an organic farm, physical training, and boarding for Std 6–10 with separate hostels for boys and girls.",
  alternates: { canonical: "/campus-life" },
  openGraph: { url: "/campus-life", title: "Campus Life at AAEMS" },
};

/* Line drawings, 24×24 */
const I = {
  target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="0.8" /></>,
  glove: <><path d="M7 11V7.5a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3V13a5 5 0 0 1-5 5h-1a4 4 0 0 1-4-4v-3Z" /><path d="M7 11h6M8 18v2.5h7V18" /></>,
  wave: <><path d="M3 9c2 0 2-1.5 4.5-1.5S10 9 12 9s2-1.5 4.5-1.5S19 9 21 9" /><path d="M3 14c2 0 2-1.5 4.5-1.5S10 14 12 14s2-1.5 4.5-1.5S19 14 21 14" /><path d="M3 19c2 0 2-1.5 4.5-1.5S10 19 12 19s2-1.5 4.5-1.5S19 19 21 19" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6 6l1.8 1.8M16.2 16.2 18 18M6 18l1.8-1.8M16.2 7.8 18 6" /></>,
  leaf: <><path d="M12 20v-8" /><path d="M12 12c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7Z" /><path d="M12 14c0-4 2.2-6.5 6.5-6.5 0 4-2.2 6.5-6.5 6.5Z" /></>,
  pulse: <path d="M3 12h4l2-4 3 8 2-4h7" />,
  book: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" /><path d="M12 6.5v13" /></>,
  home: <><path d="M3.5 10.5 12 4l8.5 6.5" /><path d="M5.5 9v10.5h13V9" /><path d="M10 19.5v-5h4v5" /></>,
  coed: <><circle cx="8" cy="7.5" r="2.5" /><circle cx="16" cy="7.5" r="2.5" /><path d="M5 20v-4.5a3 3 0 0 1 6 0V20M13 20v-4.5a3 3 0 0 1 6 0V20" /></>,
  heart: <path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10Z" />,
};
const G = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

/* Hero mosaic */
const mosaic: { image: ImageKey; label: string; position?: string }[] = [
  { image: "archery-2", label: "Archery", position: "62% 50%" },
  { image: "swimming", label: "Swimming" },
  { image: "robotics", label: "Robotics" },
  { image: "seeding", label: "Farming", position: "58% 50%" },
];

/* The activities at a glance — each chip jumps to its area below */
const chips = [
  { label: "Archery", icon: I.target, href: "#sport" },
  { label: "Boxing", icon: I.glove, href: "#sport" },
  { label: "Swimming", icon: I.wave, href: "#sport" },
  { label: "Robotics", icon: I.gear, href: "#technology" },
  { label: "Farming", icon: I.leaf, href: "#farm" },
  { label: "Physical training", icon: I.pulse, href: "#wellbeing" },
  { label: "Reading", icon: I.book, href: "#spaces" },
];

/* Four areas, wording as published */
const areas: {
  id: string;
  tone: string;
  icon: ReactNode;
  eyebrow: string;
  title: ReactNode;
  image: ImageKey;
  position?: string;
  text: string;
  points: string[];
  link?: { href: string; label: string };
}[] = [
  {
    id: "sport",
    tone: "green",
    icon: I.target,
    eyebrow: "Physical Education",
    title: <>Sports That <em>Build Character.</em></>,
    image: "archery",
    text: "We believe that sport teaches lessons no textbook can — about perseverance, teamwork, grace in defeat, and the discipline that excellence requires. Our archery classes and boxing club are new additions this year.",
    points: ["Archery — precision, patience, and focus", "Boxing club — strength through discipline", "Swimming in the school pool", "Team sports and physical education on open grounds"],
  },
  {
    id: "technology",
    tone: "blue",
    icon: I.gear,
    eyebrow: "Technology & Innovation",
    title: <>Makers and <em>Problem-Solvers.</em></>,
    image: "robotics-ai",
    text: "In our robotics lab, students design, build, and test — learning to think like engineers by making things that work, and fixing them when they do not.",
    points: ["Robotics lab"],
    link: { href: "/campus#robotics-lab", label: "Step inside the lab" },
  },
  {
    id: "farm",
    tone: "gold",
    icon: I.leaf,
    eyebrow: "The School Farm",
    title: <>Grounded <em>in the Earth.</em></>,
    image: "seeding",
    position: "58% 50%",
    text: "Our small organic farm began during this year's summer camp. Students sow, tend, and harvest — and come to understand where food comes from. This hands-on relationship with the land teaches patience and responsibility in ways a classroom cannot.",
    points: ["Sowing, tending, and harvesting by students", "Grown organically, on campus"],
  },
  {
    id: "wellbeing",
    tone: "teal",
    icon: I.pulse,
    eyebrow: "Wellbeing & Residential Life",
    title: <>Healthy Bodies, <em>Resilient Minds.</em></>,
    image: "physical-training",
    position: "50% 70%",
    text: "We take the wellbeing of our students seriously. Regular physical training, structured routines, and pastoral care help every student feel supported, seen, and capable — in school and in the hostels.",
    points: ["Regular physical training", "Pastoral care for day scholars and boarders", "Separate hostels for boys and girls, Std 6–10", "A Qur'an period for hostel students"],
  },
];

const spaces: { slug: string; name: string; tag: string; image: ImageKey; position?: string; text: string }[] = [
  {
    slug: "library-reading-room",
    name: "Library & Reading Room",
    tag: "Learning",
    image: "library-reading-room",
    position: "50% 30%",
    text: "A place for quiet reading and independent study — and for building the habit of reading for its own sake.",
  },
  {
    slug: "smart-classrooms",
    name: "Smart Classrooms",
    tag: "Academic",
    image: "values-caring",
    position: "60% 40%",
    text: "Our smart classrooms are equipped with either a projector and whiteboard or an interactive touch panel, so that teachers and students can explore ideas together.",
  },
  {
    slug: "robotics-lab",
    name: "Robotics Lab",
    tag: "STEM",
    image: "activity-robotics",
    text: "A space where students design, build, test, and try again — learning technology by using it.",
  },
];

export default async function CampusLifePage() {
  const photos = await getGallery();
  return (
    <>
      {/* Hero: words on the left, a mosaic of activity photos on the right */}
      <section className="clx-hero" data-page-hero>
        <div className="container clx-hero__grid">
          <div className="clx-hero__copy">
            <nav className="crumbs" aria-label="Breadcrumb" data-intro>
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Campus Life</span>
            </nav>
            <p className="eyebrow" data-intro>Life at AAEMS</p>
            <h1 className="clx-hero__title" data-split>
              Learning Beyond <em>the Classroom.</em>
            </h1>
            <p className="clx-hero__lead" data-intro>
              From archery to robotics, swimming to farming — student life at AAEMS stretches beyond the walls of the classroom.
            </p>
            <div className="clx-hero__actions" data-intro>
              <a className="btn" href="#activities" data-magnetic>See the activities <Icon name="arrow" /></a>
              <a className="btn btn--ghost-dark" href="/campus" data-magnetic>Explore the Campus <Icon name="arrow" /></a>
            </div>
          </div>
          <div className="clx-mosaic" aria-hidden="true">
            {mosaic.map((m, i) => (
              <figure key={m.label} className="clx-mosaic__tile" style={{ "--i": i } as CSSProperties} data-intro>
                <Photo name={m.image} alt="" sizes="(min-width: 900px) 22vw, 46vw" position={m.position} priority={i < 2} />
                <figcaption>{m.label}</figcaption>
              </figure>
            ))}
            <GrowthMark className="clx-mosaic__mark" />
          </div>
        </div>
      </section>

      {/* The activities at a glance */}
      <nav className="clx-chips" aria-label="Activities">
        <div className="container">
          <ul>
            {chips.map((c) => (
              <li key={c.label}>
                <a href={c.href}>
                  <span><G d={c.icon} /></span>
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Activities: four areas as rich cards */}
      <section className="section surface-ivory" id="activities" aria-labelledby="activities-title">
        <div className="container">
          <SectionHead
            id="activities-title"
            eyebrow="Activities & Facilities"
            title={
              <>
                Chosen Deliberately, <em>as Education.</em>
              </>
            }
            lead="We choose our activities deliberately — not as entertainment, but as education. Each one builds something essential in the student."
          />
          <div className="clx-areas">
            {areas.map((a, i) => (
              <article key={a.id} id={a.id} className={`clx-area clx-area--${a.tone}`} data-reveal style={delay((i % 2) * 120)}>
                <div className="clx-area__photo">
                  <Photo name={a.image} alt="" sizes="(min-width: 900px) 44vw, 92vw" position={a.position} />
                  <span className="clx-area__badge"><G d={a.icon} /></span>
                </div>
                <div className="clx-area__body">
                  <p className="clx-area__eyebrow">{String(i + 1).padStart(2, "0")} · {a.eyebrow}</p>
                  <h3>{a.title}</h3>
                  <p className="clx-area__text">{a.text}</p>
                  <ul className="clx-area__points">
                    {a.points.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                  {a.link ? <a className="link-arrow" href={a.link.href}>{a.link.label} <Icon name="arrow" /></a> : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Boarding */}
      <section className="section surface-forest-deep clx-board" id="boarding" aria-labelledby="boarding-title">
        <div className="container clx-board__grid">
          <div className="clx-board__head">
            <p className="eyebrow" data-reveal>Boarding &amp; Hostel</p>
            <h2 id="boarding-title" data-split>
              Day Scholars and Boarders, <em>Learning Together.</em>
            </h2>
            <p className="lead" data-reveal>
              AAEMS has both day scholars and boarders. Boarding is available for Std 6–10, with separate hostels for boys and girls, structured daily routines, and pastoral care. Students in Grades 1–5 attend as day scholars.
            </p>
            <div className="cta__actions" data-reveal>
              <a className="btn btn--gold" href="/admissions#fees" data-magnetic>Fees &amp; Boarding <Icon name="arrow" /></a>
              <a className="btn btn--ghost-light" href="/contact" data-magnetic>Ask the office <Icon name="arrow" /></a>
            </div>
          </div>
          <div className="clx-board__cards">
            {[
              { icon: I.home, strong: "Std 6–10", text: "Boarding is available for Grades 6–10" },
              { icon: I.coed, strong: "Boys & Girls", text: "Separate hostels for boys and girls" },
              { icon: I.heart, strong: "Pastoral Care", text: "Structured daily routines, and a Qur'an period for hostel students" },
            ].map((c, i) => (
              <div key={c.strong} className="clx-board__card" data-reveal style={delay(i * 100)}>
                <span><G d={c.icon} /></span>
                <strong>{c.strong}</strong>
                <p>{c.text}</p>
              </div>
            ))}
            <p className="clx-board__fees" data-reveal>
              Day scholars pay tuition only; boarders pay tuition and hostel charges. Fee details for the coming academic year are available from the school office.
            </p>
          </div>
        </div>
      </section>

      {/* Spaces for learning → explorer */}
      <section className="section surface-ivory-2" id="spaces" aria-labelledby="spaces-title">
        <div className="container">
          <SectionHead
            id="spaces-title"
            eyebrow="Spaces & Facilities"
            title={
              <>
                Spaces <em>for Learning.</em>
              </>
            }
            lead="Open grounds, a swimming pool, a robotics lab, and a small organic farm give students room to move, make, and explore."
          />
          <ul className="clx-spaces">
            {spaces.map((space, i) => (
              <li key={space.slug} data-reveal style={delay(i * 120)}>
                <a href={`/campus#${space.slug}`}>
                  <span className="clx-spaces__photo">
                    <Photo name={space.image} position={space.position} sizes="(min-width: 860px) 30vw, 92vw" />
                    <span className="clx-spaces__tag">{space.tag}</span>
                  </span>
                  <span className="clx-spaces__name">
                    {space.name}
                    <Icon name="arrow" />
                  </span>
                  <span className="clx-spaces__text">{space.text}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="arches__more" data-reveal>
            <a className="btn" href="/campus" data-magnetic>
              Explore the whole campus <Icon name="arrow" />
            </a>
          </p>
        </div>
      </section>

      <Gallery items={photos} title={<>Life at <em>AAEMS.</em></>} />

      <Cta
        eyebrow="Come and See Us"
        title={
          <>
            Experience the Campus <em>for Yourself.</em>
          </>
        }
        text="A campus visit will tell you more than any brochure can. Walk our grounds, meet our students, and feel what AAEMS is all about."
        actions={[
          { label: "Book a Campus Tour", href: "/book-a-visit" },
          { label: "Admissions", href: "/admissions" },
        ]}
        image="physical-training"
        imagePosition="50% 70%"
      />
      <SiteScripts />
    </>
  );
}
