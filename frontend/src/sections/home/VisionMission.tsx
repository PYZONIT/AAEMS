import type { CSSProperties } from "react";

/** The vision and mission, side by side. On the About page the "in full" link is dropped. */
export default function VisionMission({ id = "vision-mission", link = true }: { id?: string; link?: boolean }) {
  return (
    <>
        <section className="vm" id={id} aria-label="Vision and mission">
          <article className="vm__half vm__half--vision surface-forest">
            <svg className="vm__orbit" viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true"><circle cx="200" cy="200" r="195" strokeDasharray="2 9"/><g className="spin-a"><circle cx="200" cy="200" r="150"/><circle cx="350" cy="200" r="6" fill="currentColor" stroke="none"/><circle cx="50" cy="200" r="3" fill="currentColor" stroke="none"/></g><g className="spin-b"><ellipse cx="200" cy="200" rx="60" ry="150"/><ellipse cx="200" cy="200" rx="150" ry="60"/><circle cx="200" cy="50" r="4" fill="currentColor" stroke="none"/></g><circle cx="200" cy="200" r="100" strokeDasharray="1 6"/></svg>
            <span className="vm__ghost" aria-hidden="true" data-drift="-1">Vision</span>
            <div className="vm__body">
              <p className="eyebrow" data-reveal>Our Vision</p>
              <h2 className="vm__title" data-split>Responsible, Ethical &amp; <em>Globally Aware</em> Individuals.</h2>
              <p className="vm__text" data-reveal style={{ "--d": "150ms" } as CSSProperties}>To develop responsible, ethical, and globally aware individuals who inquire deeply, think critically, and act purposefully — equipped with knowledge, guided by values, and committed to making a positive impact in the world.</p>
              <ul className="vm__tags" data-reveal style={{ "--d": "250ms" } as CSSProperties}>
                <li>Deep Inquiry</li><li>Critical Thinking</li><li>Purposeful Action</li><li>Global Awareness</li><li>Values-Guided</li>
              </ul>
            </div>
          </article>
          <article className="vm__half vm__half--mission surface-sage">
            <svg className="vm__orbit" viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true"><g className="spin-a"><rect x="80" y="80" width="240" height="240"/><rect x="80" y="80" width="240" height="240" transform="rotate(45 200 200)"/></g><g className="spin-b"><rect x="115" y="115" width="170" height="170" transform="rotate(22.5 200 200)"/><rect x="115" y="115" width="170" height="170" transform="rotate(67.5 200 200)"/></g><circle cx="200" cy="200" r="60"/><circle cx="200" cy="200" r="195" strokeDasharray="2 9"/></svg>
            <span className="vm__ghost" aria-hidden="true" data-drift="1">Mission</span>
            <div className="vm__body">
              <p className="eyebrow" data-reveal>Our Mission</p>
              <h2 className="vm__title" data-split>Our Promise to <em>Every Student.</em></h2>
              <p className="vm__text" data-reveal style={{ "--d": "150ms" } as CSSProperties}>Ali Allana English Medium School nurtures the intellectual, ethical, social, and spiritual growth of every student through rigorous, values-integrated education and intentional character building rooted in faith. We cultivate active inquirers who pursue meaningful questions, creative thinkers who imagine new possibilities, resilient learners who grow through challenges, and compassionate agents who contribute responsibly to their communities and the world.</p>
              <p className="vm__text vm__text--strong" data-reveal style={{ "--d": "200ms" } as CSSProperties}>Above all, we prepare students to leave us not only capable, but principled — ready to act with conscience and purpose wherever they go.</p>
              <ul className="vm__tags" data-reveal style={{ "--d": "250ms" } as CSSProperties}>
                <li>Active Inquirers</li><li>Creative Thinkers</li><li>Resilient Learners</li><li>Compassionate Agents</li>
              </ul>
              {link ? (<a className="link-arrow" href="/about#vision" data-reveal style={{ "--d": "300ms" } as CSSProperties}>Vision &amp; Mission in full <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>) : null}
            </div>
          </article>
        </section>
    </>
  );
}
