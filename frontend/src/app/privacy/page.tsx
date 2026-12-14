import type { Metadata } from "next";
import { Fragment } from "react";
import SiteScripts from "@/components/SiteScripts";
import { Inline, Paragraphs } from "@/components/Text";
import { contentMeta, getPage } from "@/lib/content";
import Crumbs from "@/components/Crumbs";

/* Every word here is edited under Website pages → Privacy (backend/cms/pages/privacy.py). */
export function generateMetadata(): Promise<Metadata> {
  return contentMeta("privacy", "/privacy");
}

/** Privacy page (Launch Handbook A11). The default text is the handbook's H1, published as written. */
export default async function PrivacyPage() {
  const { notice } = await getPage("privacy");
  return (
    <>
      <section className="section legal surface-ivory" aria-labelledby="privacy-title">
        <div className="container legal__inner">
          <Crumbs current={notice.crumb} intro={false} />
          <h1 id="privacy-title">{notice.title}</h1>
          {notice.lead ? (
            <p className="lead">
              <Inline text={notice.lead} />
            </p>
          ) : null}

          {notice.sections.map((part, i) => (
            <Fragment key={part.title + i}>
              <h2>{part.title}</h2>
              <Paragraphs text={part.body} />
              {part.points.length ? (
                <ul>
                  {part.points.map((point, k) => (
                    <li key={point + k}>
                      <Inline text={point} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </Fragment>
          ))}
        </div>
      </section>
      <SiteScripts />
    </>
  );
}
