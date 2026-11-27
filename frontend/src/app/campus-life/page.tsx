import type { Metadata } from "next";
import { Cta, Feature, PageHero, SectionHead, delay } from "@/components/Blocks";
import Gallery from "@/components/Gallery";
import Icon from "@/components/Icon";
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
      <PageHero
        crumb="Campus Life"
        eyebrow="Life at AAEMS"
        title={
          <>
            Learning Beyond <em>the Classroom.</em>
          </>
        }
        lead="From archery to robotics, swimming to farming — student life at AAEMS stretches beyond the walls of the classroom."
        image="archery-2"
        imagePosition="62% 50%"
        caption="Archery on the school grounds"
        actions={[
          { label: "See the activities", href: "#activities" },
          { label: "Explore the Campus", href: "/campus", variant: "ghost" },
        ]}
      />

      {/* Marquee of what students do */}
      <div className="band" aria-hidden="true">
        <div className="marquee" data-marquee="-1">
          <div className="marquee__track">
            <span className="marquee__item">Archery</span>
            <i className="marquee__star"></i>
            <span className="marquee__item marquee__item--outline">Robotics</span>
            <i className="marquee__star"></i>
            <span className="marquee__item marquee__item--serif">Swimming</span>
            <i className="marquee__star"></i>
            <span className="marquee__item">Boxing</span>
            <i className="marquee__star"></i>
            <span className="marquee__item marquee__item--outline">Farming</span>
            <i className="marquee__star"></i>
          </div>
        </div>
      </div>

      {/* Activities */}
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

          <div className="features">
            <Feature image="archery" num="01" eyebrow="Physical Education" arch title={<>Sports That <em>Build Character.</em></>}>
              <p data-reveal>
                We believe that sport teaches lessons no textbook can — about perseverance, teamwork, grace in defeat, and the discipline that excellence requires. Our archery classes and boxing club are new additions this year.
              </p>
              <ul className="ticks" data-reveal style={delay(100)}>
                <li>Archery — precision, patience, and focus</li>
                <li>Boxing club — strength through discipline</li>
                <li>Swimming in the school pool</li>
                <li>Team sports and physical education on open grounds</li>
              </ul>
            </Feature>

            <Feature image="robotics-ai" num="02" eyebrow="Technology & Innovation" flip title={<>Makers and <em>Problem-Solvers.</em></>}>
              <p data-reveal>
                In our robotics lab, students design, build, and test — learning to think like engineers by making things that work, and fixing them when they do not.
              </p>
              <ul className="ticks" data-reveal style={delay(100)}>
                <li>Robotics lab</li>
              </ul>
              <a className="link-arrow" href="/campus#robotics-lab" data-reveal style={delay(160)}>
                Step inside the lab <Icon name="arrow" />
              </a>
            </Feature>

            <Feature image="seeding" num="03" eyebrow="The School Farm" arch imagePosition="58% 50%" title={<>Grounded <em>in the Earth.</em></>}>
              <p data-reveal>
                Our small organic farm began during this year's summer camp. Students sow, tend, and harvest — and come to understand where food comes from. This hands-on relationship with the land teaches patience and responsibility in ways a classroom cannot.
              </p>
              <ul className="ticks" data-reveal style={delay(100)}>
                <li>Sowing, tending, and harvesting by students</li>
                <li>Grown organically, on campus</li>
              </ul>
            </Feature>

            <Feature image="boxing" num="04" eyebrow="Wellbeing & Residential Life" flip title={<>Healthy Bodies, <em>Resilient Minds.</em></>}>
              <p data-reveal>
                We take the wellbeing of our students seriously. Regular physical training, structured routines, and pastoral care help every student feel supported, seen, and capable — in school and in the hostels.
              </p>
              <ul className="ticks" data-reveal style={delay(100)}>
                <li>Regular physical training</li>
                <li>Pastoral care for day scholars and boarders</li>
                <li>Separate hostels for boys and girls, Std 6–10</li>
                <li>A Qur'an period for hostel students</li>
              </ul>
            </Feature>
          </div>
        </div>
      </section>

      {/* Boarding */}
      <section className="section surface-forest boarding" id="boarding" aria-labelledby="boarding-title">
        <div className="container boarding__grid">
          <div className="boarding__head">
            <p className="eyebrow" data-reveal>
              Boarding &amp; Hostel
            </p>
            <h2 id="boarding-title" data-split>
              Day Scholars and Boarders, <em>Learning Together.</em>
            </h2>
            <p className="boarding__big numeral" aria-hidden="true" data-drift="1">
              Std 6–10
            </p>
          </div>
          <div className="boarding__body">
            <p className="lead" data-reveal>
              AAEMS has both day scholars and boarders. Boarding is available for Std 6–10, with separate hostels for boys and girls, structured daily routines, and pastoral care. Students in Grades 1–5 attend as day scholars.
            </p>
            <ul className="boarding__facts" data-stagger>
              <li>
                <strong>Std 6–10</strong>
                <span>Boarding is available for Grades 6–10</span>
              </li>
              <li>
                <strong>Boys &amp; Girls</strong>
                <span>Separate hostels for boys and girls</span>
              </li>
              <li>
                <strong>Pastoral Care</strong>
                <span>Structured daily routines, and a Qur'an period for hostel students</span>
              </li>
            </ul>
            <p data-reveal>Day scholars pay tuition only; boarders pay tuition and hostel charges. Fee details for the coming academic year are available from the school office.</p>
            <div className="cta__actions" data-reveal>
              <a className="btn btn--gold" href="/admissions#fees" data-magnetic>
                Fees &amp; Boarding <Icon name="arrow" />
              </a>
              <a className="btn btn--ghost-light" href="/contact" data-magnetic>
                Ask the office <Icon name="arrow" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Spaces for learning → explorer */}
      <section className="section surface-ivory-2" aria-labelledby="spaces-title">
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
          <ul className="arches">
            {spaces.map((space, i) => (
              <li key={space.slug} data-reveal style={delay(i * 120)}>
                <a href={`/campus#${space.slug}`} data-cursor="Enter">
                  <span className="arches__frame frame">
                    <Photo name={space.image} position={space.position} sizes="(min-width: 860px) 30vw, 92vw" />
                  </span>
                  <span className="arches__tag">{space.tag}</span>
                  <span className="arches__name">{space.name}</span>
                  <span className="arches__text">{space.text}</span>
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
