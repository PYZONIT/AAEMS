import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Ast, Editorial, SectionHead, delay } from "@/components/Blocks";
import FitCheck from "@/components/careers/FitCheck";
import RoleBoard from "@/components/careers/RoleBoard";
import Icon, { GrowthMark } from "@/components/Icon";
import Photo from "@/components/Photo";
import SiteScripts from "@/components/SiteScripts";
import ApplicationForm from "@/components/forms/ApplicationForm";
import { recruitingYear, vacancies as localVacancies, vacancySections } from "@/data/careers";
import { contact } from "@/data/site";
import { getVacancies } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Careers — Build the Impossible",
  description:
    "Careers at Ali Allana English Medium School, Akkalkuwa. Build the impossible. Become the exceptional. Teaching and operations roles for educators who would rather build a school than inherit one.",
  alternates: { canonical: "/careers" },
  openGraph: { url: "/careers", title: "Careers — Build the Impossible. Become the Exceptional." },
};

/* Line drawings, 24×24 */
const I = {
  door: <><path d="M5 20.5V4.5a1 1 0 0 1 1-1h9.5a1 1 0 0 1 1 1v16" /><path d="M3 20.5h18" /><circle cx="13.5" cy="12.5" r="0.9" fill="currentColor" /></>,
  heart: <path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10Z" />,
  people: <><circle cx="8" cy="9" r="2.8" /><circle cx="16" cy="9" r="2.8" /><path d="M3 19c0-2.8 2.2-5 5-5s5 2.2 5 5" /><path d="M11 19c0-2.8 2.2-5 5-5s5 2.2 5 5" /></>,
  growth: <><path d="M5 13.5 9 9.5l3 3 7-7" /><path d="M14 5.5h5v5" /><path d="M4 19.5h16" /></>,
  leaf: <><path d="M12 20v-8" /><path d="M12 12c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7Z" /><path d="M12 14c0-4 2.2-6.5 6.5-6.5 0 4-2.2 6.5-6.5 6.5Z" /></>,
  child: <><circle cx="12" cy="6.5" r="2.5" /><path d="M8 20l1-6-2.5-2.5M16 20l-1-6 2.5-2.5M9 11h6" /></>,
  ball: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.4 3.8 5.2 3.8 8.5s-1.3 6.1-3.8 8.5M12 3.5C9.5 5.9 8.2 8.7 8.2 12s1.3 6.1 3.8 8.5" /></>,
  home: <><path d="M3.5 10.5 12 4l8.5 6.5" /><path d="M5.5 9v10.5h13V9" /><path d="M10 19.5v-5h4v5" /></>,
  mail: <><rect x="3" y="5.5" width="18" height="13" rx="1.5" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="1.5" /><path d="m16 10 5-3v10l-5-3" /></>,
  shield: <><path d="M12 3.5 19 6v5.5c0 4.2-2.9 7.7-7 9-4.1-1.3-7-4.8-7-9V6l7-2.5Z" /><path d="m8.8 12 2.2 2.2 4.4-4.6" /></>,
};
const G = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const commitmentIcons = [I.door, I.heart, I.people];
const offerIcons = [I.growth, I.leaf, I.child, I.ball, I.home];

const commitments = [
  {
    title: "Make quality education accessible",
    text: "The best education in the world is mostly reserved for those who can pay for it. We think that is a failure of imagination, not of economics. Our aim is a school where the quality of teaching is world-class and the fee stays within reach of a family in the tribal belt of Nandurbar — so that where a child is born stops deciding what a child can become.",
  },
  {
    title: "Build the character of a community",
    text: "Marks are easy to measure and easy to forget. Character is neither. We are trying to raise young people who are honest when it costs them something, who think before they follow, and who feel responsible for people beyond their own family. That kind of character does not stay inside a school; it changes the town around it.",
  },
  {
    title: "Empower families and educators to build what comes next",
    text: "No institution can carry a generation on its own. We want parents who understand what good learning looks like and expect it, and teachers who grow here into people capable of leading quality institutions anywhere. A nation is built by communities that know how to build; we intend to be one of the places where they learn how.",
  },
];

/** Each offer as the school words it: the opening sentence, then the rest. */
const offer = [
  {
    head: "Serious, sustained professional development.",
    rest: "Your growth is part of the leadership team's job, not an afterthought. We are building a place that develops people who go on to run quality institutions.",
  },
  {
    head: "A quiet life among fields, hills and fresh air.",
    rest: "No commute, no city noise, and an organic farm you are welcome to dig in.",
  },
  {
    head: "A place for your own children at GM Vastanvi Islamic Montessori, our early-years school on the same campus.",
    rest: "",
  },
  {
    head: "A campus built for a full life: sports grounds, a swimming pool, archery and boxing clubs, and a library worth sitting in.",
    rest: "",
  },
  {
    head: "Competitive, merit-based compensation, with accommodation.",
    rest: "For exceptional senior-school candidates, on-campus accommodation is part of the package. We keep the bar high because the children deserve it, and because it is the only way a low-fee school can pay well.",
  },
];

const tests = [
  "You can teach your subject in clear, confident English.",
  "You want to learn inquiry-based teaching, or you already practise it.",
  "You are at ease in a school whose culture is rooted in Islamic values and open to every faith.",
  "You can live simply, and you find that appealing rather than merely tolerable.",
  "You would rather build something than inherit it.",
];

const applyEmail = `mailto:${contact.email}?subject=Application`;

export default async function CareersPage() {
  // Open roles come from the CMS when it is connected; otherwise the list published on the official site
  const vacancies = (await getVacancies()) ?? localVacancies;
  const totalPosts = vacancies.reduce((sum, v) => sum + v.posts, 0);
  const groups = vacancySections.map((section) => ({ ...section, roles: vacancies.filter((v) => v.section === section.id) })).filter((group) => group.roles.length > 0);

  return (
    <>
      {/* Hero: an invitation from Akkalkuwa — a postcard of the campus beside the headline */}
      <section className="cr-hero" data-page-hero>
        <div className="container cr-hero__grid">
          <div className="cr-hero__copy">
            <nav className="crumbs" aria-label="Breadcrumb" data-intro>
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Careers</span>
            </nav>
            <p className="eyebrow" data-intro>Careers at AAEMS</p>
            <h1 className="cr-hero__title" data-split>
              Build the impossible. <em>Become the exceptional.</em>
            </h1>
            <p className="cr-hero__lead" data-intro>
              We are building a world-class school in a small town in the tribal belt of Maharashtra. We are looking for a few people who would rather build a school than inherit one.
            </p>
            <div className="cr-hero__actions" data-intro>
              <a className="btn" href="#roles" data-magnetic>Open Roles <Icon name="arrow" /></a>
              <a className="btn btn--ghost-dark" href="#apply" data-magnetic>How to Apply <Icon name="arrow" /></a>
            </div>
            <ul className="cr-hero__stats" data-intro>
              <li><strong>{totalPosts}</strong> open posts</li>
              <li><strong>{vacancies.length}</strong> roles</li>
              <li><strong>{recruitingYear}</strong> academic year</li>
            </ul>
          </div>

          <figure className="cr-card" data-intro>
            <div className="cr-card__photo">
              <Photo name="hero-aerial" alt="The AAEMS campus from the air" sizes="(min-width: 900px) 40vw, 92vw" position="50% 55%" priority />
              <span className="cr-card__stamp" aria-hidden="true">
                <GrowthMark />
                <small>AAEMS</small>
              </span>
              <span className="cr-card__postmark" aria-hidden="true">
                Akkalkuwa
                <small>{recruitingYear}</small>
              </span>
            </div>
            <figcaption className="cr-card__note">
              <span className="cr-card__hello">Wish you were here —</span>
              <span>a green campus among fields and hills, where the work is building a school.</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Why this matters */}
      <section className="section careers-why surface-ivory" aria-labelledby="why-title">
        <Editorial
          id="why-title"
          eyebrow="Why This Matters"
          title={
            <>
              One Community <em>at a Time.</em>
            </>
          }
          aside={
            <p className="lead" data-reveal style={delay(120)}>
              We are looking for people who want to build something. This is what we are building, and why.
            </p>
          }
        >
          <p className="lead careers-why__open" data-reveal>
            A nation is not built in parliaments or boardrooms. It is built in classrooms, years before anyone notices. What a child learns to expect of themselves between the ages of six and sixteen — how carefully they think, how honestly they work, how much they feel responsible for others — is the foundation everything else stands on. Higher education refines it; it cannot replace it.
          </p>
          <p data-reveal>
            India has no shortage of schools. It has a shortage of schools where that foundation is laid well, and the shortage is worst exactly where the need is greatest. From Akkalkuwa, in the tribal belt of Nandurbar, the gap is not an abstraction. It is the distance between what a child here is capable of and what a child here is usually offered.
          </p>
          <p data-reveal>
            We do not believe this is solved from the top down. Strong nations are made of strong communities, and a community grows strong one institution at a time — a school that raises the standard of what families expect, what teachers can do, and what young people believe is possible for them. That is the work. It is slow, it is local, and it is the most important thing we know how to do.
          </p>
        </Editorial>
      </section>

      {/* Three things we are here to do */}
      <section className="section surface-forest-deep" aria-labelledby="three-title">
        <div className="container">
          <SectionHead
            id="three-title"
            eyebrow="What We Are Building"
            title={
              <>
                Three Things We Are <em>Here to Do.</em>
              </>
            }
            lead="The school is the visible part. Underneath it are three commitments, and they are why we ask for people of a particular kind."
          />
          <ol className="cr-commit">
            {commitments.map((c, i) => (
              <li key={c.title} data-reveal style={delay(i * 110)}>
                <span className="cr-commit__icon"><G d={commitmentIcons[i]} /></span>
                <span className="cr-commit__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The honest version */}
      <section className="section careers-honest surface-ivory-2" aria-labelledby="honest-title">
        <div className="container careers-honest__grid">
          <div className="careers-honest__head">
            <p className="eyebrow" data-reveal>
              Read This First
            </p>
            <h2 id="honest-title" data-split>
              The Honest <em>Version.</em>
            </h2>
            <p className="careers-honest__pull" data-reveal style={delay(120)}>
              We would rather you decide against us now than leave in a year.
            </p>
            <ul className="cr-facts" data-reveal style={delay(160)}>
              <li><strong>~4 hours</strong> to the nearest airport</li>
              <li><strong>~₹1,000</strong> a month, what most families pay</li>
              <li><strong>Grades 1–5</strong> moving to the IB PYP, as a Candidate School<Ast /></li>
            </ul>
            <div className="careers-honest__frame frame" data-reveal="wipe">
              <Photo name="campus-courtyard" sizes="(min-width: 960px) 38vw, 92vw" position="50% 50%" parallax />
            </div>
          </div>
          <div className="careers-honest__body">
            <p className="lead" data-reveal>
              Ali Allana English Medium School is in Akkalkuwa, a small town in the tribal belt of Nandurbar district. The nearest airport is about four hours away. Most of our families pay roughly a thousand rupees a month.
            </p>
            <p data-reveal>
              We are moving a State Board school towards the IB Primary Years Programme. We are a Candidate School
              <Ast /> for the programme: during candidacy, the PYP is being implemented in Grades 1–5 only on a trial basis, under an experienced leadership team. Most of our teachers are new to it. Our commitment is simple: an IB education at a fee a family in Akkalkuwa can afford. We do not get there by cutting what matters — teacher training and teacher pay are protected. We get there the way Jamia Islamia Ishaatul Uloom has always worked: through the support of the Trust and of those who share its purpose, so that what a family pays is not what the education costs.
            </p>
            <p data-reveal>
              We are a school rooted in faith. The Primary Years Programme is the framework through which our children learn; the values in which they learn are ours, and they live in how we treat one another. Every family is welcome here.
            </p>
            <p className="callout" data-reveal>
              If that reads as a hardship posting, this is not the place for you, and we say that with respect. If it reads as the most interesting problem in Indian education right now, keep reading.
            </p>
          </div>
        </div>
      </section>

      {/* What you get */}
      <section className="section careers-offer surface-sage" aria-labelledby="offer-title">
        <div className="container">
          <SectionHead
            id="offer-title"
            eyebrow="The Offer"
            title={
              <>
                What You <em>Get.</em>
              </>
            }
            lead="Not perks. The conditions in which serious educators do their best work."
          />
          <ul className="cr-offer">
            {offer.map((item, i) => (
              <li key={item.head} data-reveal style={delay(i * 80)}>
                <span className="cr-offer__icon"><G d={offerIcons[i]} /></span>
                <p>
                  <strong>{item.head}</strong>
                  {item.rest ? ` ${item.rest}` : null}
                </p>
              </li>
            ))}
          </ul>
          <p className="careers-offer__earned" data-reveal>
            <GrowthMark />
            <span>The package is earned, not offered by default. We will discuss it openly with every shortlisted candidate.</span>
          </p>
        </div>
      </section>

      {/* Who does well here */}
      <section className="section careers-fit surface-forest" aria-labelledby="fit-title">
        <GrowthMark className="careers-fit__mark" ring />
        <div className="container careers-fit__grid">
          <div className="careers-fit__head">
            <p className="eyebrow" data-reveal>
              Fit
            </p>
            <h2 id="fit-title" data-split>
              Who Does <em>Well Here.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              Five plain tests. Be honest with yourself about each one — tick the ones that are true. Only you see this.
            </p>
          </div>
          <div className="cr-fit-wrap" data-reveal>
            <FitCheck tests={tests} />
          </div>
        </div>
      </section>

      {/* Open roles */}
      <section className="section careers-roles surface-ivory" id="roles" aria-labelledby="roles-title">
        <div className="container">
          <SectionHead
            id="roles-title"
            eyebrow="Vacancies"
            title={
              <>
                Open <em>Roles.</em>
              </>
            }
            lead={`Academic year ${recruitingYear}. We recruit across India and welcome applications from abroad.`}
          />
          {groups.length ? (
            <>
              <div data-reveal>
                <RoleBoard groups={groups} />
              </div>
              <div className="careers-roles__foot" data-reveal>
                <p className="note">Strong candidates for roles not listed here are always welcome to write to us.</p>
                <a className="link-arrow" href="#apply">
                  How to Apply <Icon name="arrow" />
                </a>
              </div>
            </>
          ) : (
            <div className="careers-roles__empty" data-reveal>
              <GrowthMark />
              <h3>No roles are listed at the moment.</h3>
              <p>Strong candidates are always welcome to write to us.</p>
              <a className="btn" href="#apply" data-magnetic>
                Send a General Application <Icon name="arrow" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* How to apply */}
      <section className="section careers-apply surface-ivory-2" id="apply" aria-labelledby="apply-title">
        <div className="container">
          <SectionHead
            id="apply-title"
            eyebrow="Process"
            title={
              <>
                How to <em>Apply.</em>
              </>
            }
            lead="The first step takes effort on purpose. It tells us, and you, whether this is serious."
          />

          <ol className="careers-steps cr-steps" data-stagger>
            <li>
              <span className="careers-steps__num" aria-hidden="true">
                <G d={I.mail} />
                <small>1</small>
              </span>
              <h3>Write to us</h3>
              <p>
                Email{" "}
                <a className="text-link" href={applyEmail}>
                  {contact.email}
                </a>{" "}
                with the role in the subject line and three things: your CV; a clear note explaining why you want to work with us — this school, in this place, at this moment; and a link to a recorded demonstration lesson in your area of expertise. For Arts and PSPE roles, send a link to your portfolio instead of a lesson.
              </p>
              <p>
                <strong>Applications without the note and the lesson or portfolio link will not be considered.</strong>
              </p>
            </li>
            <li>
              <span className="careers-steps__num" aria-hidden="true">
                <G d={I.video} />
                <small>2</small>
              </span>
              <h3>A conversation</h3>
              <p>We watch the lesson or portfolio first, then talk online. Shortlisted candidates are invited to spend a day on campus, including a lesson with our students.</p>
            </li>
            <li>
              <span className="careers-steps__num" aria-hidden="true">
                <G d={I.shield} />
                <small>3</small>
              </span>
              <h3>Checks and offer</h3>
              <p>We follow safer-recruitment practice: references, identity and qualification checks for every appointment. Offers follow within a week of the campus visit.</p>
            </li>
          </ol>

          <div className="grid-12 careers-apply__grid">
            <div className="careers-apply__aside">
              <div className="careers-apply__frame frame" data-reveal="wipe">
                <Photo name="values-caring" sizes="(min-width: 1100px) 30vw, 60vw" position="50% 40%" parallax />
              </div>
              <div className="careers-apply__actions" data-reveal>
                <a className="btn" href={applyEmail} data-magnetic>
                  Send an Application <Icon name="arrow" />
                </a>
                <a className="btn btn--ghost-dark" href={contact.phones[0].href} data-magnetic>
                  Speak to the Office <Icon name="arrow" />
                </a>
              </div>
            </div>
            <div className="careers-apply__form" id="application" data-reveal style={delay(150)}>
              <ApplicationForm vacancies={vacancies} />
            </div>
          </div>
        </div>
      </section>

      {/* One last thing */}
      <section className="section careers-last surface-forest-deep" aria-labelledby="last-title">
        <GrowthMark className="careers-last__mark" ring />
        <div className="container careers-last__inner">
          <p className="eyebrow" data-reveal>
            One Last Thing
          </p>
          <h2 id="last-title" data-split>
            Build the impossible. <em>Become the exceptional.</em>
          </h2>
          <p className="lead" data-reveal style={delay(120)}>
            If you have read this far and it still sounds like you, we would like to hear from you. If it does not, thank you for your honesty — and ours.
          </p>
          <div className="careers-last__actions" data-reveal style={delay(200)}>
            <a className="btn btn--gold" href="#apply" data-magnetic>
              Send an Application <Icon name="arrow" />
            </a>
            <a className="btn btn--ghost-light" href={contact.phones[0].href} data-magnetic>
              Speak to the Office <Icon name="arrow" />
            </a>
          </div>
        </div>
      </section>
      <SiteScripts />
    </>
  );
}
