"use client";

import { useState } from "react";

/**
 * The admission documents as a checklist a family can tick off while gathering them.
 * Ticks live only in this page view; nothing is stored or sent.
 */
export default function DocChecklist({
  items,
  readyWord = "ready",
  ofWord = "of",
  clearLabel = "Clear",
  doneMessage = "Everything is ready for admission day.",
}: {
  items: readonly string[];
  /** The words around the checklist, edited in the CMS with the list itself. */
  readyWord?: string;
  ofWord?: string;
  clearLabel?: string;
  doneMessage?: string;
}) {
  const [done, setDone] = useState<boolean[]>(() => items.map(() => false));
  const count = done.filter(Boolean).length;
  const all = count === items.length;

  return (
    <div className={`adx-check${all ? " is-complete" : ""}`}>
      <div className="adx-check__head">
        <p className="adx-check__count">
          <strong>{count}</strong> {ofWord} {items.length} {readyWord}
        </p>
        <span className="adx-check__bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${count / items.length})` }} />
        </span>
        {count > 0 ? (
          <button type="button" className="adx-check__reset" onClick={() => setDone(items.map(() => false))}>
            {clearLabel}
          </button>
        ) : null}
      </div>
      <ul className="adx-check__list">
        {items.map((doc, i) => (
          <li key={doc + i}>
            <label className={done[i] ? "is-done" : ""}>
              <input
                type="checkbox"
                checked={done[i]}
                onChange={() => setDone((d) => d.map((v, k) => (k === i ? !v : v)))}
              />
              <span className="adx-check__box" aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3.5 8.5l3 3 6-7" />
                </svg>
              </span>
              <span className="adx-check__text">{doc}</span>
              <span className="adx-check__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="adx-check__done" aria-live="polite">{all ? doneMessage : ""}</p>
    </div>
  );
}
