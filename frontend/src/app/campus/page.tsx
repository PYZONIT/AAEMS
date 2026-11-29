import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Cta, delay } from "@/components/Blocks";
import CampusExplorer from "@/components/CampusExplorer";
import Icon, { GrowthMark } from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import type { ImageKey } from "@/data/images";
import { getFacilities } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Explore the Campus",
  description:
    "Explore the AAEMS campus in Akkalkuwa: smart classrooms, the library and reading room, the robotics lab, sports grounds, swimming pool, organic farm and hostels.",
  alternates: { canonical: "/campus" },
  openGraph: { url: "/campus", title: "Explore the AAEMS Campus" },
};

/* The hero's strip of places: each opens that place in the explorer below */
const places: { slug: string; label: string; image: ImageKey; position?: string }[] = [
  { slug: "smart-classrooms", label: "Classrooms", image: "classroom" },
  { slug: "library-reading-room", label: "Library", image: "library-reading-room", position: "50% 40%" },
  { slug: "robotics-lab", label: "Robotics Lab", image: "activity-robotics" },
  { slug: "sports-grounds", label: "Grounds", image: "drone-grounds" },
  { slug: "swimming-pool", label: "Pool", image: "pool-entrance" },
  { slug: "organic-farm", label: "Farm", image: "farming" },
];

/* The living-campus mosaic: the same five verbs as the explorer's groups */
const mosaic: { verb: string; text: string; image: ImageKey; position?: string; size: "tall" | "wide" | "box" }[] = [
  { verb: "Learn", text: "Smart classrooms and a library built for reading", image: "library-reading-room", position: "50% 40%", size: "tall" },
  { verb: "Make", text: "A robotics lab where students design, build and test", image: "robotics", size: "box" },
  { verb: "Move", text: "Open grounds and the school's own pool", image: "swimming", size: "box" },
  { verb: "Grow", text: "A small organic farm, tended by students", image: "seeding", size: "wide" },
];

const facts = [
  { strong: "Grades 1–10", text: "on one campus" },
  { strong: "Co-educational", text: "in all grades" },
  { strong: "Hostels", text: "for boys and girls, Std 6–10" },
  { strong: "English medium", text: "in every grade" },
];

export default async function CampusPage() {
  const facilities = await getFacilities();
  return (
    <>
      {/* Hero: the aerial photograph as a "field map" with a strip of places to visit */}
      <section className="cp-hero" data-page-hero>
        <div className="container cp-hero__top">
          <div className="cp-hero__copy">
            <nav className="crumbs" aria-label="Breadcrumb" data-intro>
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Campus</span>
            </nav>
            <p className="eyebrow" data-intro>The Campus</p>
            <h1 className="cp-hero__title" data-split>
              A Campus <em>That Inspires.</em>
            </h1>
          </div>
          <div className="cp-hero__side">
            <p className="cp-hero__lead" data-intro>
              A green campus in Akkalkuwa — where classrooms open into nature, and learning continues well beyond the classroom.
            </p>
            <div className="cp-hero__actions" data-intro>
              <a className="btn" href="#explorer" data-magnetic>Start exploring <Icon name="arrow" /></a>
              <a className="btn btn--ghost-dark" href="/campus-life" data-magnetic>Campus Life <Icon name="arrow" /></a>
            </div>
          </div>
        </div>

        <div className="container">
          <figure className="cp-map" data-intro-wipe>
            <Photo name="drone-campus" sizes="(min-width: 1400px) 1300px, 96vw" position="45% 42%" priority />
            <figcaption className="cp-map__pin">
              <span className="cp-map__dot" aria-hidden="true" />
              <span>
                <strong>Ali Allana English Medium School</strong>
                Akkalkuwa · Dist. Nandurbar · Maharashtra
              </span>
            </figcaption>
            <span className="cp-map__compass" aria-hidden="true">
              <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="20" cy="20" r="18" /><path d="M20 6l4 14-4 14-4-14z" fill="currentColor" fillOpacity="0.25" /><text x="20" y="5" textAnchor="middle" fontSize="5" fill="currentColor" stroke="none">N</text></svg>
            </span>
          </figure>

          <ul className="cp-places" aria-label="Places to visit on campus">
            {places.map((p, i) => (
              <li key={p.slug} style={{ "--i": i } as CSSProperties} data-intro>
                <a href={`#${p.slug}`}>
                  <Photo name={p.image} alt="" sizes="160px" position={p.position} />
                  <span>{p.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CampusExplorer facilities={facilities} />

      {/* Our living campus: a photo mosaic, one tile per kind of learning */}
      <section className="section surface-ivory cp-living" aria-labelledby="living-title">
        <div className="container">
          <div className="cp-living__head">
            <div>
              <p className="eyebrow" data-reveal>Our Living Campus</p>
              <h2 id="living-title" data-split>
                Not a Container for Learning — <em>Part of It.</em>
              </h2>
            </div>
            <p className="lead" data-reveal style={delay(120)}>
              The AAEMS campus is not a container for learning — it is part of the learning itself. Open grounds, a swimming pool, a robotics lab, and a small organic farm give students room to move, make, and explore.
            </p>
          </div>

          <div className="cp-mosaic">
            {mosaic.map((m, i) => (
              <figure key={m.verb} className={`cp-tile cp-tile--${m.size}`} data-reveal style={delay(i * 100)}>
                <Photo name={m.image} alt="" sizes="(min-width: 900px) 40vw, 92vw" position={m.position} />
                <figcaption>
                  <strong>{m.verb}</strong>
                  <span>{m.text}</span>
                </figcaption>
              </figure>
            ))}
            <div className="cp-tile cp-tile--live" data-reveal style={delay(400)}>
              <GrowthMark className="cp-tile__mark" />
              <strong>Live</strong>
              <span>Separate hostels for boys and girls, Std 6–10, with structured routines and pastoral care.</span>
              <a className="link-arrow" href="/campus-life#boarding">Boarding &amp; Hostel <Icon name="arrow" /></a>
            </div>
          </div>

          <ul className="cp-facts" aria-label="The campus at a glance">
            {facts.map((f, i) => (
              <li key={f.strong} data-reveal style={delay(i * 80)}>
                <strong>{f.strong}</strong>
                <span>{f.text}</span>
              </li>
            ))}
          </ul>
          <a className="link-arrow cp-living__more" href="/campus-life" data-reveal>
            Life on campus <Icon name="arrow" />
          </a>
        </div>
      </section>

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
        image="garden-gate"
        imagePosition="50% 50%"
      />
      <SiteScripts />
    </>
  );
}
