import type { CSSProperties } from "react";

export default function Hero() {
  return (
    <>
        <section className="hero" id="top" data-hero aria-label="Welcome to Ali Allana English Medium School">
          <div className="hero__stage">
            <svg className="hero__lattice" aria-hidden="true">
              <defs><pattern id="lattice" width="130" height="130" patternUnits="userSpaceOnUse"><g fill="none" stroke="currentColor" strokeWidth="1"><rect x="38" y="38" width="54" height="54"/><rect x="38" y="38" width="54" height="54" transform="rotate(45 65 65)"/><path d="M65 0v27M65 103v27M0 65h27M103 65h27"/></g></pattern></defs>
              <g><rect x="-130" y="-130" width="200%" height="200%" fill="url(#lattice)"/></g>
            </svg>

            <div className="hero__copy container" data-hero-copy>
              <p className="eyebrow hero__eyebrow"><span>Ali Allana English Medium School<span className="hero__sep" aria-hidden="true"> &nbsp;·&nbsp; </span><span className="hero__place">Akkalkuwa</span></span></p>
              <h1 className="hero__title" data-hero-title><span className="hero__line">Where Knowledge</span> <span className="hero__line">Meets <em>Character.</em></span></h1>
              <p className="hero__lead">An education that nurtures curious minds, builds strong character and prepares young people to contribute meaningfully to the world.</p>
              <div className="hero__actions">
                <a className="btn" href="#philosophy" data-magnetic>Explore AAEMS <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
                <a className="btn btn--ghost-dark" href="#visit" data-visit data-magnetic>Book a Campus Visit <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              </div>
            </div>

            <div className="hero__visual">
              <div className="hero__window" data-hero-window>
                <div className="hero__media" data-hero-media aria-hidden="true">
                  <div className="hero__slide is-active">
                    <img src="/images/opt/hero-aerial-1200.webp"
                         srcSet="/images/opt/hero-aerial-800.webp 800w, /images/opt/hero-aerial-1200.webp 1200w, /images/opt/hero-aerial-1500.webp 1500w"
                         sizes="100vw" alt="" width="1500" height="765" fetchPriority="high" decoding="async" style={{ objectPosition: "60% 50%" } as CSSProperties} />
                  </div>
                  <div className="hero__slide">
                    <img data-src="/images/opt/aerial-signboard-1200.webp"
                         data-srcset="/images/opt/aerial-signboard-800.webp 800w, /images/opt/aerial-signboard-1200.webp 1200w, /images/opt/aerial-signboard-1600.webp 1600w"
                         sizes="100vw" alt="" width="1600" height="900" decoding="async" style={{ objectPosition: "50% 40%" } as CSSProperties} />
                  </div>
                  <div className="hero__slide">
                    <img data-src="/images/opt/library-reading-room-1200.webp"
                         data-srcset="/images/opt/library-reading-room-800.webp 800w, /images/opt/library-reading-room-1200.webp 1200w, /images/opt/library-reading-room-1600.webp 1600w"
                         sizes="100vw" alt="" width="1600" height="1189" decoding="async" style={{ objectPosition: "50% 30%" } as CSSProperties} />
                  </div>
                </div>
                <div className="hero__window-shade" data-hero-shade aria-hidden="true"></div>
              </div>

              <div className="hero__badge" data-hero-badge aria-hidden="true">
                <div className="hero__badge-disc">
                  <svg viewBox="0 0 200 200"><defs><path id="badge-circle" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"/></defs><text><textPath href="#badge-circle" textLength="496" lengthAdjust="spacing">Knowledge ✦ Character ✦ Service ✦ AAEMS Akkalkuwa ✦</textPath></text></svg>
                  <img src="/images/logo-emblem.svg" alt="" width="60" height="61" />
                </div>
              </div>

              <div className="hero__pager" data-hero-pager>
                <p className="hero__caption"><span className="numeral" data-hero-index>01</span><span data-hero-caption>The campus, seen from above</span></p>
                <div className="hero__dots" role="group" aria-label="Hero photographs">
                  <button type="button" className="is-active" aria-label="Photograph 1: the campus, seen from above" data-caption="The campus, seen from above"><span></span></button>
                  <button type="button" aria-label="Photograph 2: the school entrance" data-caption="The school entrance"><span></span></button>
                  <button type="button" aria-label="Photograph 3: the library and reading room" data-caption="The library and reading room"><span></span></button>
                </div>
              </div>
            </div>

            <a className="hero__scroll" href="#philosophy" data-hero-scroll><span>Scroll</span><i aria-hidden="true"></i></a>
          </div>

          <div className="hero__motto" id="manifesto" data-hero-motto>
            <p className="eyebrow eyebrow--light">Our Motto</p>
            <p className="hero__motto-text display" data-motto-text>Rooted in Faith. Driven by Excellence. <em>Committed to Justice.</em></p>
            <p className="hero__motto-sub">Knowledge &nbsp;·&nbsp; Character &nbsp;·&nbsp; Service</p>
          </div>
        </section>
    </>
  );
}
