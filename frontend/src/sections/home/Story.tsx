import type { CSSProperties } from "react";

export default function Story() {
  return (
    <>
        <section className="section story surface-ivory" id="story" aria-labelledby="story-title">
          <div className="container grid-12 story__grid">
            <div className="story__media">
              <div className="story__img-main frame" data-reveal="wipe">
                <img src="/images/opt/ali-allana-800.webp" srcSet="/images/opt/ali-allana-800.webp 800w, /images/opt/ali-allana-1200.webp 1200w, /images/opt/ali-allana-1500.webp 1500w" sizes="(min-width: 960px) 44vw, 92vw" alt="The main building of Ali Allana English Medium School, its approach lined with flags" width="1500" height="974" loading="lazy" decoding="async" data-parallax-img />
              </div>
              <div className="story__img-inset frame" data-reveal="wipe" style={{ "--d": "250ms" } as CSSProperties}>
                <img src="/images/opt/hero-1-800.webp" alt="The school lawns and tree-lined walk, seen from an upper floor" width="1600" height="750" loading="lazy" decoding="async" style={{ objectPosition: "78% 50%" } as CSSProperties} />
              </div>
              <p className="story__badge" data-reveal style={{ "--d": "400ms" } as CSSProperties}><span className="numeral">A school of</span> Jamia Islamia Ishaatul Uloom, Akkalkuwa</p>
            </div>

            <div className="story__text">
              <p className="eyebrow" data-reveal>Our Story</p>
              <h2 id="story-title" data-split>A Legacy of Learning, <em>A Vision for Tomorrow.</em></h2>
              <p className="lead" data-reveal style={{ "--d": "120ms" } as CSSProperties}>Ali Allana English Medium School is part of Jamia Islamia Ishaatul Uloom, Akkalkuwa — a trust that has served education for close to half a century.</p>
              <p data-reveal style={{ "--d": "180ms" } as CSSProperties}>We are an English-medium, co-educational school for Grades 1 to 10, where enduring values and sound learning grow together.</p>

              <ol className="thread" data-reveal="fade" style={{ "--d": "200ms" } as CSSProperties}>
                <li>
                  <h3 className="thread__label">The Trust</h3>
                  <p>Jamia Islamia Ishaatul Uloom has served education in Akkalkuwa for close to half a century — and now extends that service to quality school education.</p>
                </li>
                <li>
                  <h3 className="thread__label">The School</h3>
                  <p>English medium and co-educational from Grade 1 to Std 10, with hostels for boys and girls from Std 6.</p>
                </li>
                <li>
                  <h3 className="thread__label">The Road Ahead</h3>
                  <p>Our primary grades (1–5) are in candidacy for the IB Primary Years Programme — AAEMS is a Candidate School<a className="ast-link" href="#ib-status" aria-label="See IB candidacy statement">*</a> for the PYP. Grades 6–10 follow the Maharashtra State Board.</p>
                </li>
              </ol>

              <figure className="story__quote" data-reveal>
                <blockquote>“The mind is not a vessel to be filled, but a fire to be kindled.”</blockquote>
                <figcaption>— Plutarch</figcaption>
              </figure>

              <a className="btn btn--ghost-dark" href="/about" data-reveal data-magnetic>Learn more about AAEMS <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
            </div>
          </div>
        </section>
    </>
  );
}
