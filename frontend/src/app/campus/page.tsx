import type { Metadata } from "next";
import { Cta, PageHero, delay } from "@/components/Blocks";
import CampusExplorer from "@/components/CampusExplorer";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import { getFacilities } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Explore the Campus",
  description:
    "Explore the AAEMS campus in Akkalkuwa: smart classrooms, the library and reading room, the robotics lab, sports grounds, swimming pool, organic farm and hostels.",
  alternates: { canonical: "/campus" },
  openGraph: { url: "/campus", title: "Explore the AAEMS Campus" },
};

export default async function CampusPage() {
  const facilities = await getFacilities();
  return (
    <>
      <PageHero
        variant="wide"
        crumb="Campus"
        eyebrow="The Campus"
        title={
          <>
            A Campus <em>That Inspires.</em>
          </>
        }
        lead="A green campus in Akkalkuwa — where classrooms open into nature, and learning continues well beyond the classroom."
        image="campus-wide"
        imagePosition="50% 50%"
        actions={[
          { label: "Start exploring", href: "#explorer" },
          { label: "Campus Life", href: "/campus-life", variant: "ghost" },
        ]}
      />

      <CampusExplorer facilities={facilities} />

      {/* Our living campus */}
      <section className="section surface-ivory living" aria-labelledby="living-title">
        <div className="container living__grid">
          <div className="living__text">
            <p className="eyebrow" data-reveal>
              Our Living Campus
            </p>
            <h2 id="living-title" data-split>
              Not a Container for Learning — <em>Part of It.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              The AAEMS campus is not a container for learning — it is part of the learning itself. Open grounds, a swimming pool, a robotics lab, and a small organic farm give students room to move, make, and explore.
            </p>
            <ul className="tally" aria-label="The campus at a glance" data-reveal style={delay(200)}>
              <li>
                <strong>1–10</strong>
                <span>grades</span>
              </li>
              <li>
                <strong>Co-Ed</strong>
                <span>all grades</span>
              </li>
              <li>
                <strong>6–10</strong>
                <span>hostels, Std</span>
              </li>
            </ul>
            <a className="link-arrow" href="/campus-life" data-reveal style={delay(260)}>
              Life on campus <Icon name="arrow" />
            </a>
          </div>
          <div className="living__media">
            <div className="living__arch frame" data-reveal="wipe">
              <Photo name="hero-3" sizes="(min-width: 900px) 30vw, 60vw" position="72% 50%" parallax />
            </div>
            <div className="living__arch frame" data-reveal="wipe" style={delay(150)}>
              <Photo name="hero-1" sizes="(min-width: 900px) 30vw, 60vw" position="30% 50%" parallax />
            </div>
            <div className="living__arch frame" data-reveal="wipe" style={delay(300)}>
              <Photo name="sports" sizes="(min-width: 900px) 30vw, 60vw" parallax />
            </div>
          </div>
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
        image="hero-entrance"
        imagePosition="50% 40%"
      />
      <SiteScripts />
    </>
  );
}
