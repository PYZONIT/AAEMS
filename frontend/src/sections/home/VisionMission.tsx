import Photo from "@/components/Photo";

/**
 * Vision and mission as a two-part scroll scene (lib/site.js, sectionEffects.vm).
 * On large screens the stage pins: the mission photograph wipes up over the vision one
 * and the statements trade places. Elsewhere, and without motion, the two panels simply
 * follow one another as photograph-and-text pairs. On the About page the "in full" link is dropped.
 */
export default function VisionMission({ id = "vision-mission", link = true }: { id?: string; link?: boolean }) {
  const titleId = `${id}-title`;
  return (
    <section className="vm surface-forest-deep" id={id} aria-labelledby={titleId}>
      <div className="vm__stage">
        <div className="vm__inner container">
          <div className="vm__bar">
            <p className="eyebrow">Vision &amp; Mission</p>
            <ol className="vm__steps" aria-hidden="true">
              <li className="is-active" data-vm-step>
                <span>01</span> Vision
              </li>
              <li data-vm-step>
                <span>02</span> Mission
              </li>
            </ol>
            <span className="vm__progress" aria-hidden="true">
              <span data-vm-progress></span>
            </span>
          </div>
          <h2 className="visually-hidden" id={titleId}>
            Our vision and mission
          </h2>

          <div className="vm__panel vm__panel--vision" data-vm-panel>
            <div className="vm__media" data-vm-media>
              <Photo name="primary-years" position="50% 30%" sizes="(min-width: 960px) 40vw, 100vw" />
              <span className="vm__num" aria-hidden="true">01</span>
            </div>
            <div className="vm__copy" data-vm-copy>
              <p className="vm__label">Our Vision</p>
              <h3 className="vm__title">
                Responsible, Ethical &amp; <em>Globally Aware</em> Individuals.
              </h3>
              <p className="vm__text vm__text--lead">
                To develop responsible, ethical, and globally aware individuals who inquire deeply, think critically, and act purposefully — equipped with knowledge, guided by values, and committed to making a positive impact in the world.
              </p>
              <ul className="vm__tags">
                <li>Deep Inquiry</li>
                <li>Critical Thinking</li>
                <li>Purposeful Action</li>
                <li>Global Awareness</li>
                <li>Values-Guided</li>
              </ul>
            </div>
          </div>

          <div className="vm__panel vm__panel--mission" data-vm-panel>
            <div className="vm__media" data-vm-media>
              <Photo name="ali-allana" position="58% 50%" sizes="(min-width: 960px) 40vw, 100vw" />
              <span className="vm__num" aria-hidden="true">02</span>
            </div>
            <div className="vm__copy" data-vm-copy>
              <p className="vm__label">Our Mission</p>
              <h3 className="vm__title">
                Our Promise to <em>Every Student.</em>
              </h3>
              <p className="vm__text">
                Ali Allana English Medium School nurtures the intellectual, ethical, social, and spiritual growth of every student through rigorous, values-integrated education and intentional character building rooted in faith. We cultivate active inquirers who pursue meaningful questions, creative thinkers who imagine new possibilities, resilient learners who grow through challenges, and compassionate agents who contribute responsibly to their communities and the world.
              </p>
              <p className="vm__promise">
                Above all, we prepare students to leave us not only capable, but principled — ready to act with conscience and purpose wherever they go.
              </p>
              <ul className="vm__tags">
                <li>Active Inquirers</li>
                <li>Creative Thinkers</li>
                <li>Resilient Learners</li>
                <li>Compassionate Agents</li>
              </ul>
              {link ? (
                <a className="link-arrow" href="/about#vision">
                  Vision &amp; Mission in full{" "}
                  <svg className="i" aria-hidden="true">
                    <use href="#i-arrow" />
                  </svg>
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
