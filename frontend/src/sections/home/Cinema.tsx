import Icon from "@/components/Icon";
import { images, imageSrc, imageSrcSet } from "@/data/images";

const clouds = [
  { src: 1, x: -1, y: -0.2, style: { left: "-22%", top: "-12%", width: "92%" } },
  { src: 2, x: 1, y: -0.3, style: { right: "-24%", top: "-8%", width: "96%" } },
  { src: 3, x: -1, y: 0.25, style: { left: "-28%", top: "30%", width: "100%" } },
  { src: 1, x: 1, y: 0.3, style: { right: "-26%", top: "34%", width: "98%" } },
  { src: 2, x: -0.4, y: 1, style: { left: "4%", top: "52%", width: "110%" } },
  { src: 3, x: 0.3, y: -1, style: { left: "-6%", top: "-34%", width: "118%" } },
];

const photo = images["entrance-path"];

/**
 * The opening scene (Launch Handbook A1, D1). The school's name and the IB candidacy logo
 * hang in cloud; about two seconds after the page loads the cloud clears by itself (it never
 * waits for scrolling) to the photograph of the entrance path with the headline, the motto,
 * the buttons and the candidacy chip over it. It plays once per visit, can be skipped, and is
 * not played at all where the visitor prefers reduced motion: lib/site.js (sectionEffects.cinema).
 * Only the photograph is preloaded (E4); everything else is marked lazy, which on screen still
 * loads at once but keeps React from adding a preload for it.
 * Without motion this is the end state: the photograph with the headline over it.
 */
export default function Cinema() {
  return (
    <section className="cinema" id="top" data-cinema aria-labelledby="cinema-title">
      <div className="cinema__stage">
        <div className="cinema__shot" data-cinema-wide>
          <img
            src={imageSrc("entrance-path", 1600)}
            srcSet={imageSrcSet("entrance-path")}
            sizes="100vw"
            alt={photo.alt}
            width={photo.w}
            height={photo.h}
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <div className="cinema__grade" data-cinema-grade aria-hidden="true"></div>

        <div className="cinema__fog" data-cinema-fog aria-hidden="true"></div>
        <div className="cinema__clouds" aria-hidden="true">
          {clouds.map((cloud, i) => (
            <img key={i} src={`/images/fx/cloud-${cloud.src}.webp`} alt="" style={cloud.style} data-cloud={`${cloud.x},${cloud.y}`} decoding="async" loading="lazy" />
          ))}
        </div>

        <div className="cinema__name" data-cinema-name aria-hidden="true">
          <p className="cinema__name-place">Akkalkuwa &nbsp;·&nbsp; Maharashtra</p>
          <p className="cinema__name-big">Ali Allana</p>
          <p className="cinema__name-sub">English Medium School</p>
          {/* The IB's own combined file, "IB Candidacy PYP for light backgrounds", used unaltered:
              no ring, shadow or recolouring, with clear space of half the IB button's height */}
          <div className="cinema__ib" data-ib>
            <img src="/images/ib-pyp-candidacy.png" alt="" width={1116} height={300} decoding="async" loading="lazy" />
            <p className="cinema__ib-note">Candidate School* &nbsp;·&nbsp; IB Primary Years Programme</p>
          </div>
        </div>

        {/* The welcome: the headline over the photograph */}
        <div className="cinema__welcome" data-cinema-welcome>
          <div className="cinema__copy" data-cinema-copy>
            <p className="eyebrow">Akkalkuwa &nbsp;·&nbsp; Maharashtra</p>
            <h1 className="cinema__title" id="cinema-title">
              <span>Where Knowledge</span> <span>Meets <em>Character.</em></span>
            </h1>
            <p className="cinema__tagline">Rooted in Faith. Driven by Excellence. Committed to Justice.</p>
            <div className="cinema__actions">
              <a className="btn btn--gold" href="/book-a-visit" data-magnetic>
                Book a Campus Visit <Icon name="arrow" />
              </a>
              <a className="btn btn--ghost-light" href="/campus#explorer" data-magnetic>
                Explore the Campus <Icon name="arrow" />
              </a>
            </div>
            <p className="cinema__status">
              <img src="/images/ib-in-candidacy.png" alt="" width={240} height={240} decoding="async" loading="lazy" />
              <span>
                <strong>Candidate School<a className="ast-link" href="#ib-status" aria-label="See IB candidacy statement">*</a></strong>
                IB Primary Years Programme · Grades 1–5
              </span>
            </p>
          </div>
        </div>

        <button type="button" className="cinema__skip" data-cinema-skip hidden>
          Skip
        </button>
      </div>
    </section>
  );
}
