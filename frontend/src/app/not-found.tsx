import type { Metadata } from "next";
import Icon, { Khatam } from "@/components/Icon";
import SiteScripts from "@/components/SiteScripts";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <section className="page-hero lost" data-page-hero>
        <Khatam className="lost__mark" ring />
        <div className="container lost__inner">
          <p className="eyebrow" data-intro>
            Page not found
          </p>
          <h1 className="page-hero__title" data-split>
            This Page Has <em>Moved On.</em>
          </h1>
          <p className="page-hero__lead" data-intro>
            The page you were looking for is not here. It may have been renamed when the site was rebuilt — the links below will take you where you need to go.
          </p>
          <div className="page-hero__actions" data-intro>
            <a className="btn" href="/" data-magnetic>
              Back to the homepage <Icon name="arrow" />
            </a>
            <a className="btn btn--ghost-dark" href="/contact" data-magnetic>
              Contact the school <Icon name="arrow" />
            </a>
          </div>
        </div>
      </section>
      <SiteScripts />
    </>
  );
}
