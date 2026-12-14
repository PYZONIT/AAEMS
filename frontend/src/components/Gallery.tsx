import type { CSSProperties, ReactNode } from "react";
import { galleryCategories, type GalleryCategory, type GalleryItem } from "@/data/gallery";
import { rich } from "./Text";

type Props = {
  items: GalleryItem[];
  id?: string;
  eyebrow?: string;
  /** Heading: CMS text (*words* for the gold accent) or JSX. */
  title: ReactNode;
  surface?: string;
  /** The words on the "All" button and the category names (edited under Campus Life → Photo gallery) */
  allLabel?: string;
  labels?: Partial<Record<GalleryCategory, string>>;
};

/** Filterable masonry of school photographs. Filtering and the viewer are wired up by lib/site.js. */
export default function Gallery({ items, id = "gallery", eyebrow = "Campus Gallery", title, surface = "surface-ivory", allLabel = "All", labels = {} }: Props) {
  const categories = galleryCategories
    .filter((c) => items.some((item) => item.category === c.id))
    .map((c) => ({ ...c, label: labels[c.id] || c.label }));
  return (
    <section className={`section gallery ${surface}`} id={id} aria-labelledby={`${id}-title`}>
      <div className="container">
        <header className="gallery__head">
          <div className="sec-head">
            <p className="eyebrow" data-reveal>
              {eyebrow}
            </p>
            <h2 id={`${id}-title`} data-split>
              {rich(title)}
            </h2>
          </div>
          <div className="filters" role="group" aria-label="Filter photographs" data-filters data-reveal style={{ "--d": "150ms" } as CSSProperties}>
            <button type="button" className="is-active" aria-pressed="true" data-filter="all">
              {allLabel}
            </button>
            {categories.map((c) => (
              <button type="button" aria-pressed="false" data-filter={c.id} key={c.id}>
                {c.label}
              </button>
            ))}
          </div>
        </header>

        <div className="masonry" data-gallery>
          {items.map((item) => (
            <a className="g-item" href={item.full} data-cat={item.category} data-caption={item.caption} data-cursor="View" key={item.full}>
              <img src={item.thumb} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" />
              <span className="g-item__cap">
                <small>{categories.find((c) => c.id === item.category)?.label}</small>
                {item.caption}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
