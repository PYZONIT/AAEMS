import type { CSSProperties } from "react";

export default function Philosophy() {
  return (
    <>
        <section className="section pillars surface-ivory" id="philosophy" aria-labelledby="philosophy-title">
          <div className="container">
            <header className="sec-head sec-head--split">
              <p className="eyebrow" data-reveal>Our Philosophy</p>
              <h2 id="philosophy-title" data-split>Education Beyond <em>the Classroom.</em></h2>
              <p className="lead" data-reveal style={{ "--d": "150ms" } as CSSProperties}>An education that builds intellect and conscience together — developing the whole person, not just the academic.</p>
            </header>

            <div className="trip" data-trip>
              <article className="trip__panel is-active">
                <div className="trip__media"><img src="/images/opt/values-caring-1200.webp" srcSet="/images/opt/values-caring-800.webp 800w, /images/opt/values-caring-1200.webp 1200w" sizes="(min-width: 860px) 60vw, 92vw" alt="A teacher leading primary students in a session on caring" width="1400" height="1050" loading="lazy" decoding="async" style={{ objectPosition: "55% 35%" } as CSSProperties} /></div>
                <span className="trip__num numeral" aria-hidden="true">01</span><i className="trip__star" aria-hidden="true"></i>
                <div className="trip__content">
                  <h3><button className="trip__toggle" type="button" aria-expanded="true" aria-controls="trip-1"><span className="trip__name">Character</span></button></h3>
                  <div className="trip__body" id="trip-1"><div>
                    <p>Building moral integrity, ethical grounding and intellectual rigour.</p>
                    <a className="link-arrow" href="#beliefs">Our values <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
                  </div></div>
                </div>
              </article>
              <article className="trip__panel">
                <div className="trip__media"><img src="/images/opt/primary-years-900.webp" srcSet="/images/opt/primary-years-600.webp 600w, /images/opt/primary-years-900.webp 900w" sizes="(min-width: 860px) 60vw, 92vw" alt="A primary student reading at a table in the library" width="900" height="1428" loading="lazy" decoding="async" style={{ objectPosition: "50% 24%" } as CSSProperties} /></div>
                <span className="trip__num numeral" aria-hidden="true">02</span><i className="trip__star" aria-hidden="true"></i>
                <div className="trip__content">
                  <h3><button className="trip__toggle" type="button" aria-expanded="false" aria-controls="trip-2"><span className="trip__name">Knowledge</span></button></h3>
                  <div className="trip__body" id="trip-2"><div>
                    <p>Encouraging inquiry, critical thinking and deep understanding.</p>
                    <a className="link-arrow" href="/academics">Academics <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
                  </div></div>
                </div>
              </article>
              <article className="trip__panel">
                <div className="trip__media"><img src="/images/opt/seeding-600.webp" alt="A student sowing on the school's organic farm" width="600" height="400" loading="lazy" decoding="async" style={{ objectPosition: "58% 50%" } as CSSProperties} /></div>
                <span className="trip__num numeral" aria-hidden="true">03</span><i className="trip__star" aria-hidden="true"></i>
                <div className="trip__content">
                  <h3><button className="trip__toggle" type="button" aria-expanded="false" aria-controls="trip-3"><span className="trip__name">Service</span></button></h3>
                  <div className="trip__body" id="trip-3"><div>
                    <p>Inspiring students to contribute to their communities with compassion and purpose.</p>
                    <a className="link-arrow" href="/campus-life">Campus life <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
                  </div></div>
                </div>
              </article>
            </div>
          </div>
        </section>
    </>
  );
}
