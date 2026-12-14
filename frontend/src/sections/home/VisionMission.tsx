import Photo from "@/components/Photo";
import { Inline } from "@/components/Text";
import type { AboutContent } from "@/content/types";

/**
 * Vision and mission as a two-part scroll scene (lib/site.js, sectionEffects.vm).
 * On large screens the stage pins: the mission photograph wipes up over the vision one
 * and the statements trade places. Elsewhere, and without motion, the two panels simply
 * follow one another as photograph-and-text pairs. On the About page the "in full" link is dropped.
 * The words and photographs are edited under Website pages → About AAEMS → Vision & Mission.
 */
export default function VisionMission({ c, id = "vision-mission", link = true }: { c: AboutContent["vision"]; id?: string; link?: boolean }) {
  const titleId = `${id}-title`;
  return (
    <section className="vm surface-forest-deep" id={id} aria-labelledby={titleId}>
      <div className="vm__stage">
        <div className="vm__inner container">
          <div className="vm__bar">
            <p className="eyebrow">{c.eyebrow}</p>
            <ol className="vm__steps" aria-hidden="true">
              <li className="is-active" data-vm-step>
                <span>01</span> {c.vision_label.replace(/^Our /, "")}
              </li>
              <li data-vm-step>
                <span>02</span> {c.mission_label.replace(/^Our /, "")}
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
              <Photo name={c.vision_image} sizes="(min-width: 960px) 40vw, 100vw" />
              <span className="vm__num" aria-hidden="true">01</span>
            </div>
            <div className="vm__copy" data-vm-copy>
              <p className="vm__label">{c.vision_label}</p>
              <h3 className="vm__title">
                <Inline text={c.vision_title} />
              </h3>
              <p className="vm__text vm__text--lead">
                <Inline text={c.vision_text} />
              </p>
              <ul className="vm__tags">
                {c.vision_tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="vm__panel vm__panel--mission" data-vm-panel>
            <div className="vm__media" data-vm-media>
              <Photo name={c.mission_image} sizes="(min-width: 960px) 90vh, 100vw" />
              <span className="vm__num" aria-hidden="true">02</span>
            </div>
            <div className="vm__copy" data-vm-copy>
              <p className="vm__label">{c.mission_label}</p>
              <h3 className="vm__title">
                <Inline text={c.mission_title} />
              </h3>
              <p className="vm__text">
                <Inline text={c.mission_text} />
              </p>
              {c.mission_promise ? (
                <p className="vm__promise">
                  <Inline text={c.mission_promise} />
                </p>
              ) : null}
              <ul className="vm__tags">
                {c.mission_tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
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
