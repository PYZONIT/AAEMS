"use client";

import { useState } from "react";
import Icon from "@/components/Icon";

/** The five plain tests as a private self-check. Nothing is stored or sent. */
export default function FitCheck({ tests }: { tests: string[] }) {
  const [yes, setYes] = useState<boolean[]>(() => tests.map(() => false));
  const n = yes.filter(Boolean).length;
  const message =
    n === 0
      ? "Tick the ones that are honestly true of you."
      : n === tests.length
        ? "That sounds like you. We would like to hear from you."
        : `${n} of ${tests.length}. Be honest about the rest — the tests are here to save us both time.`;

  return (
    <div className={`cr-fit${n === tests.length ? " is-all" : ""}`}>
      <ol className="cr-fit__list">
        {tests.map((t, i) => (
          <li key={t}>
            <label className={yes[i] ? "is-yes" : ""}>
              <input type="checkbox" checked={yes[i]} onChange={() => setYes((y) => y.map((v, k) => (k === i ? !v : v)))} />
              <span className="cr-fit__num" aria-hidden="true">{i + 1}</span>
              <span className="cr-fit__text">{t}</span>
              <span className="cr-fit__tick" aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
              </span>
            </label>
          </li>
        ))}
      </ol>
      <div className="cr-fit__result" aria-live="polite">
        <span className="cr-fit__meter" aria-hidden="true">
          {tests.map((t, i) => <i key={t} className={i < n ? "is-on" : ""} />)}
        </span>
        <p>{message}</p>
        {n === tests.length ? <a className="btn btn--gold cr-fit__cta" href="#apply">How to Apply <Icon name="arrow" /></a> : null}
      </div>
    </div>
  );
}
