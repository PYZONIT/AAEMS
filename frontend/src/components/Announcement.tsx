"use client";

import { useEffect, useState } from "react";
import { Inline } from "@/components/Text";

/**
 * The announcement switched on under Site-wide details: a small notice in the corner of every page.
 * It arrives a moment after the page, can be closed, and stays closed for that visitor until the wording changes.
 * (A bar above the header would push the fixed header and the full-screen openings out of place.)
 */
export default function Announcement({ text, link }: { text: string; link: { label: string; href: string } }) {
  const id = `aaems-notice:${text}`;
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let closed = false;
    try {
      closed = window.localStorage.getItem(id) === "closed";
    } catch {}
    if (closed) return;
    const timer = window.setTimeout(() => setShown(true), 1200);
    return () => window.clearTimeout(timer);
  }, [id]);

  function close() {
    setShown(false);
    try {
      window.localStorage.setItem(id, "closed");
    } catch {}
  }

  return (
    <aside className={`notice${shown ? " is-shown" : ""}`} aria-label="Announcement" aria-hidden={!shown} inert={!shown}>
      <span className="notice__dot" aria-hidden="true" />
      <p className="notice__text">
        <Inline text={text} />
        {link.label && link.href ? (
          <>
            {" "}
            <a className="notice__link" href={link.href}>
              {link.label}
            </a>
          </>
        ) : null}
      </p>
      <button type="button" className="notice__close" onClick={close} aria-label="Close the announcement">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </aside>
  );
}
