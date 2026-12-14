import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Icon, { GrowthMark } from "@/components/Icon";
import SiteScripts from "@/components/SiteScripts";
import { Inline } from "@/components/Text";
import { getPage } from "@/lib/content";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default async function NotFound() {
  /* Edited under Website pages → Page not found */
  const { message, signpost } = await getPage("not-found");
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
            <p className="eyebrow" data-intro>{message.eyebrow}</p>
            <h1 className="nf__title" data-split>
              <Inline text={message.title} />
            </h1>
            {message.lead ? (
              <p className="nf__lead" data-intro>
                <Inline text={message.lead} />
              </p>
            ) : null}
            <div className="nf__actions" data-intro>
              {message.actions.map((action, i) => (
                <a key={action.href + i} className={i === 0 ? "btn" : "btn btn--ghost-dark"} href={action.href} data-magnetic>
                  {action.label} <Icon name="arrow" />
                </a>
              ))}
            </div>
          </div>

          <nav className="nf__post" aria-label="Popular pages" data-intro>
            <span className="nf__pole" aria-hidden="true" />
            <ul>
              {signpost.signs.map((s, i) => (
                <li key={s.href + i} style={{ "--i": i } as CSSProperties}>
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
