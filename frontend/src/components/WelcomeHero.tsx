import Crumbs from "@/components/Crumbs";
import type { ReactNode } from "react";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import { Inline, rich } from "@/components/Text";
import type { ImageKey, ImageValue } from "@/data/images";
import { getSite } from "@/lib/content";

type Action = { label: string; href: string; ghost?: boolean };

/**
 * The light "welcome" hero shared by inner pages, in the home page's identity: words on
 * ivory with the IB candidacy badge, a photograph running to the right edge.
 * Animated by the page-intro script (data-page-hero / data-split / data-intro / data-intro-wipe).
 */
export default async function WelcomeHero({
  crumb,
  eyebrow,
  title,
  lead,
  image,
  imagePosition,
  caption,
  actions,
}: {
  crumb: string;
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  image: ImageKey | ImageValue;
  imagePosition?: string;
  caption?: string;
  actions: Action[];
}) {
  const { candidacy } = await getSite();
  return (
    <section className="ab-hero" data-page-hero>
      <div className="ab-hero__copy">
        <Crumbs current={crumb} />
        <p className="eyebrow" data-intro>{eyebrow}</p>
        <h1 className="ab-hero__title" data-split>{rich(title)}</h1>
        <p className="ab-hero__lead" data-intro>{rich(lead)}</p>
        <p className="ab-hero__status" data-intro>
          <img src="/images/ib-in-candidacy-120.webp" alt="" width={120} height={120} />
          <span>
            <strong><Inline text={candidacy.title} /></strong>
            {candidacy.detail}
          </span>
        </p>
        <div className="ab-hero__actions" data-intro>
          {actions.map((a, i) => (
            <a key={a.href + a.label} className={`btn${(a.ghost ?? i > 0) ? " btn--ghost-dark" : ""}`} href={a.href} data-magnetic>
              {a.label} <Icon name="arrow" />
            </a>
          ))}
        </div>
      </div>
      <figure className="ab-hero__photo" data-intro-wipe>
        <Photo name={image} sizes="(min-width: 900px) 48vw, 100vw" position={imagePosition} priority />
        {caption ? <figcaption>{caption}</figcaption> : null}
      </figure>
    </section>
  );
}
