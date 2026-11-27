import type { CSSProperties, ReactNode } from "react";
import type { ImageKey } from "@/data/images";
import Icon, { Khatam } from "./Icon";
import Photo from "./Photo";

/** Stagger delay for [data-reveal] elements, in milliseconds. */
export const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

type Action = { label: string; href: string; variant?: "solid" | "ghost" | "gold" | "ghost-light" };

function ActionButton({ action }: { action: Action }) {
  const cls = { solid: "btn", ghost: "btn btn--ghost-dark", gold: "btn btn--gold", "ghost-light": "btn btn--ghost-light" }[action.variant ?? "solid"];
  return (
    <a className={cls} href={action.href} data-magnetic>
      {action.label} <Icon name="arrow" />
    </a>
  );
}

/* ---- Page hero ----------------------------------------------------------- */
type PageHeroProps = {
  /** Breadcrumb label for this page. */
  crumb: string;
  eyebrow: string;
  /** Headline; wrap the accent phrase in <em>. */
  title: ReactNode;
  lead: ReactNode;
  image: ImageKey;
  imagePosition?: string;
  imageAlt?: string;
  caption?: string;
  actions?: Action[];
  /** "wide" puts the headline above a panoramic photograph. */
  variant?: "split" | "wide";
};

export function PageHero({ crumb, eyebrow, title, lead, image, imagePosition, imageAlt, caption, actions, variant = "split" }: PageHeroProps) {
  const copy = (
    <>
      <nav className="crumbs" aria-label="Breadcrumb" data-intro>
        <a href="/">Home</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{crumb}</span>
      </nav>
      <p className="eyebrow" data-intro>
        {eyebrow}
      </p>
      <h1 className="page-hero__title" data-split>
        {title}
      </h1>
    </>
  );
  const side = (
    <>
      <p className="page-hero__lead" data-intro>
        {lead}
      </p>
      {actions?.length ? (
        <div className="page-hero__actions" data-intro>
          {actions.map((a) => (
            <ActionButton action={a} key={a.href + a.label} />
          ))}
        </div>
      ) : null}
    </>
  );
  return (
    <section className={`page-hero${variant === "wide" ? " page-hero--wide" : ""}`} data-page-hero>
      <svg className="page-hero__lattice" aria-hidden="true">
        <defs>
          <pattern id="page-lattice" width="130" height="130" patternUnits="userSpaceOnUse">
            <g fill="none" stroke="currentColor" strokeWidth="1">
              <rect x="38" y="38" width="54" height="54" />
              <rect x="38" y="38" width="54" height="54" transform="rotate(45 65 65)" />
              <path d="M65 0v27M65 103v27M0 65h27M103 65h27" />
            </g>
          </pattern>
        </defs>
        <g>
          <rect x="-130" y="-130" width="200%" height="200%" fill="url(#page-lattice)" />
        </g>
      </svg>

      <div className="container page-hero__grid">
        <div className="page-hero__copy">
          {copy}
          {variant === "wide" ? <div className="page-hero__side">{side}</div> : side}
        </div>
        <div className="page-hero__visual">
          <div className="page-hero__arch" data-intro-wipe>
            <Photo name={image} alt={imageAlt} position={imagePosition} sizes={variant === "wide" ? "100vw" : "(min-width: 900px) 40vw, 92vw"} priority />
          </div>
          {variant === "split" ? <Khatam className="page-hero__mark" ring /> : null}
          {caption ? (
            <p className="page-hero__caption" data-intro>
              <span className="numeral">✦</span>
              {caption}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* ---- Section heading ------------------------------------------------------ */
export function SectionHead({ eyebrow, title, lead, id, split = true }: { eyebrow: string; title: ReactNode; lead?: ReactNode; id?: string; split?: boolean }) {
  return (
    <header className={`sec-head${split && lead ? " sec-head--split" : ""}`}>
      <p className="eyebrow" data-reveal>
        {eyebrow}
      </p>
      <h2 id={id} data-split>
        {title}
      </h2>
      {lead ? (
        <p className="lead" data-reveal style={delay(150)}>
          {lead}
        </p>
      ) : null}
    </header>
  );
}

/* ---- Editorial: sticky heading, scrolling text --------------------------- */
export function Editorial({ eyebrow, title, id, aside, children }: { eyebrow: string; title: ReactNode; id?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="container editorial">
      <div className="editorial__aside">
        <p className="eyebrow" data-reveal>
          {eyebrow}
        </p>
        <h2 id={id} data-split>
          {title}
        </h2>
        {aside}
      </div>
      <div className="editorial__body">{children}</div>
    </div>
  );
}

/* ---- Numbered rows -------------------------------------------------------- */
export type RowItem = { title: string; text: ReactNode; num?: string };

export function Rows({ items, compact, as: Tag = "ol" }: { items: RowItem[]; compact?: boolean; as?: "ol" | "ul" }) {
  return (
    <Tag className={`rows${compact ? " rows--compact" : ""}`}>
      {items.map((item, i) => (
        <li className="row" key={item.title} data-reveal style={delay(Math.min(i, 4) * 60)}>
          <span className="row__num" aria-hidden="true">
            {item.num ?? String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="row__title">{item.title}</h3>
          <div className="row__text">{typeof item.text === "string" ? <p>{item.text}</p> : item.text}</div>
        </li>
      ))}
    </Tag>
  );
}

/* ---- Feature: photograph + text ------------------------------------------- */
type FeatureProps = {
  image: ImageKey;
  imageAlt?: string;
  imagePosition?: string;
  arch?: boolean;
  flip?: boolean;
  num?: string;
  eyebrow?: string;
  title: ReactNode;
  id?: string;
  children: ReactNode;
};

export function Feature({ image, imageAlt, imagePosition, arch, flip, num, eyebrow, title, id, children }: FeatureProps) {
  return (
    <article className={`feature${flip ? " feature--flip" : ""}`} id={id}>
      <div className="feature__media">
        <div className={`feature__frame frame${arch ? " feature__frame--arch" : ""}`} data-reveal="wipe">
          <Photo name={image} alt={imageAlt} position={imagePosition} sizes="(min-width: 900px) 46vw, 92vw" parallax />
        </div>
        {num ? (
          <span className="feature__num" aria-hidden="true" data-reveal="fade" style={delay(300)}>
            {num}
          </span>
        ) : null}
      </div>
      <div className="feature__text">
        {eyebrow ? (
          <p className="eyebrow" data-reveal>
            {eyebrow}
          </p>
        ) : null}
        <h3 data-split>{title}</h3>
        {children}
      </div>
    </article>
  );
}

/* ---- Quote band ------------------------------------------------------------ */
export function QuoteBand({ quote, source, surface = "surface-sage", children }: { quote: string; source: string; surface?: string; children?: ReactNode }) {
  return (
    <section className={`section quote-band ${surface}`}>
      <Khatam className="quote-band__mark" ring />
      <div className="container">
        <figure>
          <blockquote data-split>{quote}</blockquote>
          <figcaption data-reveal>{source}</figcaption>
        </figure>
        {children}
      </div>
    </section>
  );
}

/* ---- Questions and answers ------------------------------------------------- */
export function Faq({ items }: { items: { question: string; answer: ReactNode }[] }) {
  return (
    <div className="faq" data-reveal>
      {items.map((item) => (
        <details key={item.question}>
          <summary>
            {item.question}
            <Icon name="plus" />
          </summary>
          <div className="faq__answer">{typeof item.answer === "string" ? <p>{item.answer}</p> : item.answer}</div>
        </details>
      ))}
    </div>
  );
}

/* ---- Closing call to action ------------------------------------------------- */
export function Cta({ eyebrow, title, text, actions, image, imagePosition }: { eyebrow: string; title: ReactNode; text: ReactNode; actions: Action[]; image?: ImageKey; imagePosition?: string }) {
  return (
    <section className="section cta surface-forest">
      <Khatam className="cta__ornament" ring />
      <div className="container cta__grid">
        <div className="cta__copy">
          <p className="eyebrow" data-reveal>
            {eyebrow}
          </p>
          <h2 data-split>{title}</h2>
          <p data-reveal style={delay(120)}>
            {text}
          </p>
          <div className="cta__actions" data-reveal style={delay(200)}>
            {actions.map((a, i) => (
              <ActionButton action={{ ...a, variant: a.variant ?? (i === 0 ? "gold" : "ghost-light") }} key={a.href + a.label} />
            ))}
          </div>
        </div>
        {image ? (
          <div className="cta__arch frame" data-reveal="wipe">
            <Photo name={image} position={imagePosition} sizes="(min-width: 860px) 30vw, 0px" parallax />
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ---- Facts band (the four headline facts) ---------------------------------- */
export function FactsBand() {
  return (
    <div className="facts-band">
      <ul className="facts container" aria-label="AAEMS at a glance" data-stagger>
        <li>
          <strong>
            IB PYP Candidate School
            <a className="ast-link" href="#ib-status" aria-label="See IB candidacy statement">
              *
            </a>
          </strong>
          <span>Primary Years · Grades 1–5</span>
        </li>
        <li>
          <strong>Grades 1–10</strong>
          <span>English medium of instruction</span>
        </li>
        <li>
          <strong>Co-educational</strong>
          <span>In all grades</span>
        </li>
        <li>
          <strong>Boarding</strong>
          <span>Std 6–10 · Boys &amp; girls</span>
        </li>
      </ul>
    </div>
  );
}

/** The asterisk that links "Candidate School*" to the IB statement in the footer. */
export function Ast() {
  return (
    <a className="ast-link" href="#ib-status" aria-label="See IB candidacy statement">
      *
    </a>
  );
}
