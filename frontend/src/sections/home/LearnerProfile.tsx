"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Icon from "@/components/Icon";
import { Inline } from "@/components/Text";
import type { HomeContent } from "@/content/types";
import { glyphs } from "@/data/learnerProfile";

/**
 * The IB learner profile as ten expanding strips. One strip is always open; hovering,
 * clicking, tapping or focusing another opens it instead. Nothing changes on its own.
 * On phones the strips stack into a vertical accordion.
 * The words are edited under Website pages → Home page → The IB learner profile; the page passes them in as `c`.
 */

const Glyph = ({ word }: { word: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {glyphs[word]}
  </svg>
);

export default function LearnerProfile({ c }: { c: HomeContent["profile"] }) {
  const attributes = c.attributes;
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
          <p className="eyebrow">{c.eyebrow}</p>
          <h2 id="profile-band-title">
            <Inline text={c.title} />
          </h2>
        </div>
        <div className="lp__aside">
          {c.text ? (
            <p>
              <Inline text={c.text} />
            </p>
          ) : null}
          {c.link.label && c.link.href ? (
            <a className="link-arrow" href={c.link.href}>
              {c.link.label} <Icon name="arrow" />
            </a>
          ) : null}
        </div>
      </div>

      <p className="container lp__hint" aria-hidden="true">
        <span className="lp__hint-hover">{c.hint_hover}</span>
        <span className="lp__hint-tap">{c.hint_tap}</span>
      </p>

      <ol className="container lp__strips" aria-label="The ten IB learner profile attributes" onPointerLeave={hoverCancel}>
        {attributes.map(({ word, line, icon }, i) => {
          const num = String(i + 1).padStart(2, "0");
          const on = active === i;
          return (
            <li key={word + i} className={`lp__item${on ? " is-open" : ""}`} style={{ "--i": i } as CSSProperties}>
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
                <span className="lp__icon"><Glyph word={icon} /></span>
                <span className="lp__vname" aria-hidden="true">{word}</span>
                <span className="lp__body">
                  <span className="lp__count" aria-hidden="true">{num} / {attributes.length}</span>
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
