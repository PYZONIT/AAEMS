import type { ReactNode } from "react";
import { Ast } from "@/components/Blocks";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import type { ImageKey } from "@/data/images";

type Action = { label: string; href: string; ghost?: boolean };

/**
 * The light "welcome" hero shared by inner pages, in the home page's identity: words on
 * ivory with the IB candidacy badge, a photograph running to the right edge.
 * Animated by the page-intro script (data-page-hero / data-split / data-intro / data-intro-wipe).
 */
export default function WelcomeHero({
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
  image: ImageKey;
  imagePosition?: string;
  caption?: string;
  actions: Action[];
}) {
  return (
    <section className="ab-hero" data-page-hero>
      <div className="ab-hero__copy">
        <nav className="crumbs" aria-label="Breadcrumb" data-intro>
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{crumb}</span>
        </nav>
        <p className="eyebrow" data-intro>{eyebrow}</p>
        <h1 className="ab-hero__title" data-split>{title}</h1>
        <p className="ab-hero__lead" data-intro>{lead}</p>
        <p className="ab-hero__status" data-intro>
          <img src="/images/ib-in-candidacy.png" alt="" width={240} height={240} />
          <span>
            <strong>Candidate School<Ast /></strong>
            IB Primary Years Programme · Grades 1–5
          </span>
        </p>
        <div className="ab-hero__actions" data-intro>
          {actions.map((a) => (
            <a key={a.href} className={`btn${a.ghost ? " btn--ghost-dark" : ""}`} href={a.href} data-magnetic>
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
