import type { Metadata } from "next";
import { Ast, Editorial, PageHero, Rows, SectionHead, delay } from "@/components/Blocks";
import Icon, { Khatam } from "@/components/Icon";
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
  const groups = vacancySections.map((section) => ({ ...section, roles: vacancies.filter((v) => v.section === section.id) })).filter((group) => group.roles.length > 0);

  return (
    <>
      <PageHero
        variant="wide"
        crumb="Careers"
        eyebrow="Careers at AAEMS"
        title={
          <>
            Build the impossible. <em>Become the exceptional.</em>
          </>
        }
        lead="We are building a world-class school in a small town in the tribal belt of Maharashtra. We are looking for a few people who would rather build a school than inherit one."
        image="hero-aerial"
        imagePosition="50% 55%"
        caption="The AAEMS campus, Akkalkuwa"
        actions={[
          { label: "Open Roles", href: "#roles" },
          { label: "How to Apply", href: "#apply", variant: "ghost" },
        ]}
      />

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
          <Rows items={commitments} />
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
            <div className="careers-honest__frame frame" data-reveal="wipe">
              <Photo name="campus-wide" sizes="(min-width: 960px) 38vw, 92vw" position="40% 50%" parallax />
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
          <ul className="careers-offer__list" data-stagger>
            {offer.map((item, i) => (
              <li key={item.head}>
                <span className="numeral" aria-hidden="true">
                  {["i.", "ii.", "iii.", "iv.", "v."][i]}
                </span>
                <p>
                  <strong>{item.head}</strong>
                  {item.rest ? ` ${item.rest}` : null}
                </p>
              </li>
            ))}
          </ul>
          <p className="careers-offer__earned" data-reveal>
            <Khatam />
            <span>The package is earned, not offered by default. We will discuss it openly with every shortlisted candidate.</span>
          </p>
        </div>
      </section>

      {/* Who does well here */}
      <section className="section careers-fit surface-forest" aria-labelledby="fit-title">
        <Khatam className="careers-fit__mark" ring />
        <div className="container careers-fit__grid">
          <div className="careers-fit__head">
            <p className="eyebrow" data-reveal>
              Fit
            </p>
            <h2 id="fit-title" data-split>
              Who Does <em>Well Here.</em>
            </h2>
            <p className="lead" data-reveal style={delay(120)}>
              Five plain tests. Be honest with yourself about each one.
            </p>
          </div>
          <ol className="careers-fit__tests">
            {tests.map((test, i) => (
              <li key={test} data-reveal style={delay(Math.min(i, 3) * 60)}>
                <span className="numeral" aria-hidden="true">
                  {i + 1}
                </span>
                <p>{test}</p>
              </li>
            ))}
          </ol>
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
              <div className="table-wrap careers-roles__table" data-reveal>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Role</th>
                      <th scope="col">Section</th>
                      <th scope="col" className="num">
                        Posts
                      </th>
                    </tr>
                  </thead>
                  {groups.map((group) => (
                    <tbody key={group.id}>
                      <tr className="group">
                        <th scope="rowgroup" colSpan={3}>
                          {group.heading}
                        </th>
                      </tr>
                      {group.roles.map((role) => (
                        <tr key={role.title}>
                          <th scope="row">{role.title}</th>
                          <td>
                            <span className="pill pill--open">{group.short}</span>
                          </td>
                          <td className="num">{role.posts}</td>
                        </tr>
                      ))}
                    </tbody>
                  ))}
                </table>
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
              <Khatam />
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

          <ol className="careers-steps" data-stagger>
            <li>
              <span className="careers-steps__num numeral" aria-hidden="true">
                1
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
              <span className="careers-steps__num numeral" aria-hidden="true">
                2
              </span>
              <h3>A conversation</h3>
              <p>We watch the lesson or portfolio first, then talk online. Shortlisted candidates are invited to spend a day on campus, including a lesson with our students.</p>
            </li>
            <li>
              <span className="careers-steps__num numeral" aria-hidden="true">
                3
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
        <Khatam className="careers-last__mark" ring />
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
