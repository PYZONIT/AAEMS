import Icon from "@/components/Icon";
import { imageSrc, imageSrcSet } from "@/data/images";

const clouds = [
  { src: 1, x: -1, y: -0.2, style: { left: "-22%", top: "-12%", width: "92%" } },
  { src: 2, x: 1, y: -0.3, style: { right: "-24%", top: "-8%", width: "96%" } },
  { src: 3, x: -1, y: 0.25, style: { left: "-28%", top: "30%", width: "100%" } },
  { src: 1, x: 1, y: 0.3, style: { right: "-26%", top: "34%", width: "98%" } },
  { src: 2, x: -0.4, y: 1, style: { left: "4%", top: "52%", width: "110%" } },
  { src: 3, x: 0.3, y: -1, style: { left: "-6%", top: "-34%", width: "118%" } },
];

/**
 * The opening scene. The school's name hangs in cloud; as the visitor scrolls, the
 * cloud parts over the wide aerial photograph, the view moves in on the campus and
 * the headline arrives. The scroll choreography is in lib/site.js (sectionEffects.cinema);
 * without motion this is a still: the campus photograph with the headline over it.
 */
export default function Cinema() {
  return (
    <section className="cinema" id="top" data-cinema aria-label="Welcome to Ali Allana English Medium School">
      <div className="cinema__stage">
        <div className="cinema__shot" data-cinema-wide aria-hidden="true">
          <img src={imageSrc("aerial-building", 1600)} srcSet={imageSrcSet("aerial-building")} sizes="100vw" alt="" width={2400} height={1350} fetchPriority="high" decoding="async" />
        </div>
        <div className="cinema__shot cinema__shot--near" data-cinema-near aria-hidden="true">
          <img src={imageSrc("aerial-building", 1600)} srcSet={imageSrcSet("aerial-building")} sizes="100vw" alt="" width={2400} height={1350} decoding="async" />
        </div>
        <div className="cinema__grade" data-cinema-grade aria-hidden="true"></div>

        <div className="cinema__fog" data-cinema-fog aria-hidden="true"></div>
        <div className="cinema__clouds" aria-hidden="true">
          {clouds.map((cloud, i) => (
            <img key={i} src={`/images/fx/cloud-${cloud.src}.webp`} alt="" style={cloud.style} data-cloud={`${cloud.x},${cloud.y}`} decoding="async" />
          ))}
        </div>

        <div className="cinema__name" data-cinema-name aria-hidden="true">
          <p className="cinema__name-place">Akkalkuwa &nbsp;·&nbsp; Maharashtra</p>
          <p className="cinema__name-big">Ali Allana</p>
          <p className="cinema__name-sub">English Medium School</p>
          {/* The IB seal: a gold ring draws round the "In Candidacy" roundel, the PYP
              ribbon unfurls from behind it, hairlines run out to either side. */}
          <div className="cinema__ib" data-ib>
            <div className="cinema__ib-row">
              <span className="cinema__ib-line" data-ib-line></span>
              <span className="cinema__ib-seal" data-ib-seal>
                <span className="cinema__ib-halo"></span>
                <svg className="cinema__ib-ring" viewBox="0 0 120 120" aria-hidden="true">
                  <circle className="cinema__ib-orbit" cx="60" cy="60" r="58" />
                  <circle className="cinema__ib-trace" cx="60" cy="60" r="52" pathLength="1" data-ib-trace />
                </svg>
                <img src="/images/ib-in-candidacy.png" alt="" width={240} height={240} decoding="async" />
              </span>
              <span className="cinema__ib-ribbon" data-ib-ribbon>
                <img src="/images/ib-pyp-mark.png" alt="" width={676} height={220} decoding="async" />
              </span>
              <span className="cinema__ib-line cinema__ib-line--end" data-ib-line></span>
            </div>
            <p className="cinema__ib-note" data-ib-note>Candidate School* &nbsp;·&nbsp; IB Primary Years Programme</p>
          </div>
        </div>

        {/* The welcome: after the flight over the campus, a light page with the people it is for */}
        <div className="cinema__welcome" data-cinema-welcome>
          <div className="cinema__copy" data-cinema-copy>
            <p className="eyebrow">Ali Allana English Medium School &nbsp;·&nbsp; Akkalkuwa</p>
            <h1 className="cinema__title">
              <span>Where Knowledge</span> <span>Meets <em>Character.</em></span>
            </h1>
            <p className="cinema__lead">An education that nurtures curious minds, builds strong character and prepares young people to contribute meaningfully to the world.</p>
            <p className="cinema__status">
              <img src="/images/ib-in-candidacy.png" alt="" width={240} height={240} decoding="async" />
              <span>
                <strong>Candidate School<a className="ast-link" href="#ib-status" aria-label="See IB candidacy statement">*</a></strong>
                IB Primary Years Programme · Grades 1–5
              </span>
            </p>
            <div className="cinema__actions">
              <a className="btn" href="/campus#explorer" data-magnetic>
                Explore the Campus <Icon name="arrow" />
              </a>
              <a className="btn btn--ghost-dark" href="/book-a-visit" data-magnetic>
                Book a Campus Visit <Icon name="arrow" />
              </a>
            </div>
          </div>
          <figure className="cinema__people" data-cinema-people>
            <img src={imageSrc("library-reading-room", 1200)} srcSet={imageSrcSet("library-reading-room")} sizes="(min-width: 900px) 50vw, 100vw" alt="Students choosing books in the school library" width={1600} height={1189} decoding="async" />
            <figcaption>Students in the library and reading room</figcaption>
          </figure>
        </div>

        <p className="cinema__scroll" data-cinema-scroll aria-hidden="true">
          <span>Scroll</span>
          <i></i>
        </p>
      </div>
    </section>
  );
}
