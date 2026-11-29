import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Icon, { GrowthMark } from "@/components/Icon";
import SiteScripts from "@/components/SiteScripts";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/* A campus signpost: the places most visitors are looking for */
const signs = [
  { href: "/admissions", label: "Admissions", note: "How to join AAEMS" },
  { href: "/academics", label: "Academics", note: "Primary & Secondary Years" },
  { href: "/why-ib", label: "Why the IB?", note: "Our PYP candidacy" },
  { href: "/campus", label: "The Campus", note: "Step inside" },
  { href: "/calendar", label: "Calendar", note: "Term dates & holidays" },
  { href: "/book-a-visit", label: "Book a Visit", note: "Come and see us" },
];

export default function NotFound() {
  return (
    <>
      <section className="nf" data-page-hero>
        <div className="container nf__grid">
          <div className="nf__copy">
            <p className="nf__code" aria-hidden="true" data-intro>
              <span>4</span>
              <span className="nf__zero">
                <GrowthMark ring />
              </span>
              <span>4</span>
            </p>
            <p className="eyebrow" data-intro>Page not found</p>
            <h1 className="nf__title" data-split>
              This Page Has <em>Moved On.</em>
            </h1>
            <p className="nf__lead" data-intro>
              The page you were looking for is not here. It may have been renamed when the site was rebuilt — the signpost will take you where you need to go.
            </p>
            <div className="nf__actions" data-intro>
              <a className="btn" href="/" data-magnetic>Back to the homepage <Icon name="arrow" /></a>
              <a className="btn btn--ghost-dark" href="/contact" data-magnetic>Contact the school <Icon name="arrow" /></a>
            </div>
          </div>

          <nav className="nf__post" aria-label="Popular pages" data-intro>
            <span className="nf__pole" aria-hidden="true" />
            <ul>
              {signs.map((s, i) => (
                <li key={s.href} style={{ "--i": i } as CSSProperties}>
                  <a href={s.href}>
                    <span>
                      <strong>{s.label}</strong>
                      <small>{s.note}</small>
                    </span>
                    <Icon name="arrow" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
      <SiteScripts />
    </>
  );
}
