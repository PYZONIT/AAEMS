"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Icon from "@/components/Icon";
import { attributes, glyphs } from "@/data/learnerProfile";

/**
 * The IB learner profile as ten expanding strips. One strip is always open; hovering,
 * clicking, tapping or focusing another opens it instead. Nothing changes on its own.
 * On phones the strips stack into a vertical accordion.
 */

const Glyph = ({ word }: { word: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {glyphs[word]}
  </svg>
);

export default function LearnerProfile() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const hoverTimer = useRef(0);

  /* A short delay on hover, so sweeping the pointer across the strips doesn't open each one */
  const hoverOpen = (i: number) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setActive(i), 90);
  };
  const hoverCancel = () => window.clearTimeout(hoverTimer.current);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  /* Entrance once the grid reaches the screen */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("is-in"); return; }
    el.classList.add("will-animate");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="lp surface-forest-deep" ref={root} aria-labelledby="profile-band-title">
      <div className="container lp__head">
        <div>
          <p className="eyebrow">The IB Learner Profile</p>
          <h2 id="profile-band-title">
            IB learners <em>strive to be…</em>
          </h2>
        </div>
        <div className="lp__aside">
          <p>
            Ten attributes valued by IB World Schools. As a Candidate School<a className="ast-link" href="#ib-status" aria-label="See IB candidacy statement">*</a> for the PYP, we are working with these attributes in our primary grades.
          </p>
          <a className="link-arrow" href="/academics#learner-profile">
            The learner profile at AAEMS <Icon name="arrow" />
          </a>
        </div>
      </div>

      <p className="container lp__hint" aria-hidden="true">
        <span className="lp__hint-hover">Hover over an attribute to open it</span>
        <span className="lp__hint-tap">Tap an attribute to open it</span>
      </p>

      <ol className="container lp__strips" aria-label="The ten IB learner profile attributes" onPointerLeave={hoverCancel}>
        {attributes.map(([word, line], i) => {
          const num = String(i + 1).padStart(2, "0");
          const on = active === i;
          return (
            <li key={word} className={`lp__item${on ? " is-open" : ""}`} style={{ "--i": i } as CSSProperties}>
              <button
                type="button"
                className="lp__strip"
                aria-expanded={on}
                onClick={() => { hoverCancel(); setActive(i); }}
                onFocus={() => setActive(i)}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") hoverOpen(i); }}
              >
                <span className="lp__ghost" aria-hidden="true">{num}</span>
                <span className="lp__num">{num}</span>
                <span className="lp__icon"><Glyph word={word} /></span>
                <span className="lp__vname" aria-hidden="true">{word}</span>
                <span className="lp__body">
                  <span className="lp__count" aria-hidden="true">{num} / 10</span>
                  <span className="lp__word">{word}</span>
                  <span className="lp__line">{line}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <p className="container lp__credit">IB learner profile attributes © International Baccalaureate Organization 2018</p>
    </section>
  );
}
