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
          <img src={imageSrc("campus-wide", 1536)} srcSet={imageSrcSet("campus-wide")} sizes="100vw" alt="" width={1536} height={531} fetchPriority="high" decoding="async" />
        </div>
        <div className="cinema__shot cinema__shot--near" data-cinema-near aria-hidden="true">
          <img src={imageSrc("hero-aerial", 1500)} srcSet={imageSrcSet("hero-aerial")} sizes="100vw" alt="" width={1500} height={765} decoding="async" />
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
        </div>

        <div className="cinema__copy container" data-cinema-copy>
          <p className="eyebrow eyebrow--light">Ali Allana English Medium School &nbsp;·&nbsp; Akkalkuwa</p>
          <h1 className="cinema__title">
            <span>Where Knowledge</span> <span>Meets <em>Character.</em></span>
          </h1>
          <p className="cinema__lead">An education that nurtures curious minds, builds strong character and prepares young people to contribute meaningfully to the world.</p>
          <div className="cinema__actions">
            <a className="btn btn--gold" href="#explorer" data-magnetic>
              Explore the Campus <Icon name="arrow" />
            </a>
            <a className="btn btn--ghost-light" href="/book-a-visit" data-magnetic>
              Book a Campus Visit <Icon name="arrow" />
            </a>
          </div>
        </div>

        <p className="cinema__scroll" data-cinema-scroll aria-hidden="true">
          <span>Scroll</span>
          <i></i>
        </p>
      </div>
    </section>
  );
}
