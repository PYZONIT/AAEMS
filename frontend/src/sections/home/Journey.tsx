"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import { Inline } from "@/components/Text";
import type { HomeContent } from "@/content/types";

/**
 * The learning journey: four steps on a winding path that climbs across grassy platforms.
 * Each platform holds a figure: a school photograph.
 * The words and photographs are edited under Website pages → Home page → The learning journey;
 * the page (app/page.tsx) passes them in as `c`.
 */
/* Scene geometry, in the SVG's own units */
const W = 900;
const H = 600;
const PLAT = [
  { x: 140, y: 480 },
  { x: 340, y: 375 },
  { x: 550, y: 275 },
  { x: 760, y: 175 },
];
const RX = 92;
const RY = 31;
const DEPTH = 26;
const ROAD = "M -30 570 C 40 560, 80 510, 140 480 C 220 440, 260 385, 340 375 C 430 365, 470 290, 550 275 C 640 258, 680 190, 760 175 C 820 165, 860 120, 930 95";
const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;
const SIDE = `M ${-RX} 0 A ${RX} ${RY} 0 0 0 ${RX} 0 L ${RX} ${DEPTH} A ${RX} ${RY} 0 0 1 ${-RX} ${DEPTH} Z`;

/* Leaf tufts around each platform: [dx, dy, rotation, scale] */
const TUFTS: [number, number, number, number][] = [
  [-RX + 6, -4, -35, 1],
  [-RX + 18, -12, -10, 0.8],
  [RX - 10, -6, 30, 0.95],
  [RX - 24, -16, 8, 0.75],
  [-20, -RY + 2, -5, 0.6],
];

/* Line drawings (24×24) for the "What your child becomes" cards; editors choose one per card */
const glyphs: Record<string, ReactNode> = {
  explorer: <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5.5 5.5" /><path d="M10.5 7.5a3 3 0 0 1 3 3" /></>,
  thinker: <><path d="M9 17.5h6M10 20.5h4" /><path d="M12 3.5a6 6 0 0 0-3.6 10.8c.4.3.6.8.6 1.3v1.9h6v-1.9c0-.5.2-1 .6-1.3A6 6 0 0 0 12 3.5Z" /></>,
  communicator: <><path d="M4 5.5h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-4 3v-3H4A1.5 1.5 0 0 1 2.5 13V7A1.5 1.5 0 0 1 4 5.5Z" /><path d="M19 9.5h.5A1.5 1.5 0 0 1 21 11v5.5a1.5 1.5 0 0 1-1.5 1.5h-.5v2.5L15.5 18H11" /></>,
  global: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.3 2.3 3.5 5.2 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.2-3.5-8.5S9.7 5.8 12 3.5Z" /></>,
};
/* The cards' colours, in order */
const tones = ["mint", "sky", "lilac", "peach"];

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Journey({ c }: { c: HomeContent["journey"] }) {
  const stages = c.steps;
  const root = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const road = useRef<SVGPathElement>(null);
  const walker = useRef<SVGGElement>(null);
  const walkerAt = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  /* Phones: teachers' role and skills fold away behind "More details" */
  const [more, setMore] = useState(false);

  /* Entrance: the section animates in once it reaches the screen */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (reduced()) {
      el.classList.add("is-in");
      return;
    }
    el.classList.add("will-animate");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* The walker: a glowing marker that travels the road to the active platform */
  useEffect(() => {
    const path = road.current;
    const dot = walker.current;
    if (!path || !dot) return;
    const total = path.getTotalLength();
    const stops = PLAT.map((p) => {
      let best = 0;
      let bestD = Infinity;
      for (let l = 0; l <= total; l += 2) {
        const pt = path.getPointAtLength(l);
        const d = (pt.x - p.x) ** 2 + (pt.y - p.y) ** 2;
        if (d < bestD) { bestD = d; best = l; }
      }
      return best;
    });
    const place = (l: number) => {
      const pt = path.getPointAtLength(l);
      dot.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      walkerAt.current = l;
    };
    const to = stops[active];
    const from = walkerAt.current ?? to;
    if (reduced() || from === to) { place(to); return; }
    let raf = 0;
    const t0 = performance.now();
    const dur = 900 + Math.abs(to - from) * 1.4;
    const step = (now: number) => {
      const k = Math.min((now - t0) / dur, 1);
      const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      place(from + (to - from) * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  /* Gentle 3D tilt of the scene toward the pointer */
  useEffect(() => {
    const el = scene.current;
    if (!el || reduced() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    };
    const leave = () => { el.style.setProperty("--mx", "0"); el.style.setProperty("--my", "0"); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);

  const pick = (i: number) => { setTouched(true); setActive(i); };
  const s = stages[active];

  return (
    <section className="jr" id="journey" ref={root} aria-labelledby="journey-title">
      {/* Heading row */}
      <div className="container jr__head">
        <div>
          <p className="eyebrow">{c.eyebrow}</p>
          <h2 id="journey-title">
            <Inline text={c.title} />
          </h2>
        </div>
        <div className="jr__head-aside">
          {c.sub ? (
            <p className="jr__sub">
              <Inline text={c.sub} />
            </p>
          ) : null}
          {c.note ? (
            <p className="jr__note">
              <Inline text={c.note} />
            </p>
          ) : null}
          {c.link.label && c.link.href ? (
            <a className="link-arrow" href={c.link.href}>
              {c.link.label} <Icon name="arrow" />
            </a>
          ) : null}
        </div>
      </div>

      {/* The path and the step card, side by side */}
      <div className="container jr__main">
        {/* The winding path */}
        <div className="jr__scene" ref={scene}>
          {!touched && <p className="jr__hint" aria-hidden="true">{c.hint}</p>}
          <div className="jr__stage">
            <svg className="jr__svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
              <defs>
                <linearGradient id="jr-side" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#efe6cf" />
                  <stop offset="1" stopColor="#d6c7a0" />
                </linearGradient>
                <linearGradient id="jr-side-shade" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#000" stopOpacity="0.1" />
                  <stop offset="0.45" stopColor="#000" stopOpacity="0" />
                  <stop offset="1" stopColor="#000" stopOpacity="0.16" />
                </linearGradient>
                <radialGradient id="jr-grass" cx="0.4" cy="0.35" r="0.75">
                  <stop offset="0" stopColor="#b9dc95" />
                  <stop offset="0.7" stopColor="#8fc26c" />
                  <stop offset="1" stopColor="#6fa653" />
                </radialGradient>
                <radialGradient id="jr-shadow">
                  <stop offset="0" stopColor="#0e3d2f" stopOpacity="0.22" />
                  <stop offset="1" stopColor="#0e3d2f" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="jr-glow">
                  <stop offset="0" stopColor="#fff6dc" />
                  <stop offset="0.35" stopColor="#e9cf8f" stopOpacity="0.9" />
                  <stop offset="1" stopColor="#d6bc85" stopOpacity="0" />
                </radialGradient>
                <path id="jr-leaf" d="M0 0 C -6 -10, -5 -22, 0 -30 C 5 -22, 6 -10, 0 0 Z" />
              </defs>

              {/* soft ground wash */}
              <ellipse cx="470" cy="420" rx="460" ry="170" fill="#e4efe7" opacity="0.7" />

              {/* the road */}
              <g className="jr__road">
                <path d={ROAD} className="jr__road-edge" pathLength={1} />
                <path d={ROAD} className="jr__road-top" pathLength={1} />
                <path d={ROAD} className="jr__road-line" />
                <path d={ROAD} ref={road} fill="none" stroke="none" />
              </g>

              {/* platforms */}
              {PLAT.map((p, i) => (
                <g key={i} transform={`translate(${p.x} ${p.y})`}>
                  <g className={`jr__plat${i === active ? " is-active" : ""}`} style={{ "--i": i } as CSSProperties}>
                    <ellipse cx="0" cy={DEPTH + 16} rx={RX * 1.25} ry={RY * 0.9} fill="url(#jr-shadow)" />
                    <path d={SIDE} fill="url(#jr-side)" />
                    <path d={SIDE} fill="url(#jr-side-shade)" />
                    <ellipse cx="0" cy="0" rx={RX + 3} ry={RY + 2} fill="#6fa653" />
                    <ellipse cx="0" cy="-1" rx={RX} ry={RY} fill="url(#jr-grass)" />
                    <ellipse className="jr__ring" cx="0" cy="0" rx={RX + 12} ry={RY + 9} />
                    {TUFTS.map(([dx, dy, r, sc], k) => (
                      <g key={k} transform={`translate(${dx} ${dy}) scale(${sc})`}>
                        <g className="jr__tuft" style={{ "--k": k } as CSSProperties}>
                          <use href="#jr-leaf" transform={`rotate(${r - 18})`} fill="#5f9a47" />
                          <use href="#jr-leaf" transform={`rotate(${r + 14}) scale(0.85)`} fill="#7cb75b" />
                          <use href="#jr-leaf" transform={`rotate(${r}) scale(1.1)`} fill="#4c8a3c" />
                        </g>
                      </g>
                    ))}
                  </g>
                </g>
              ))}

              {/* the learner, travelling the road */}
              <g ref={walker} className="jr__walker">
                <circle r="26" fill="url(#jr-glow)" className="jr__walker-glow" />
                <circle r="8" fill="#fff" stroke="#a17e3a" strokeWidth="3" />
              </g>
            </svg>

            {/* figures standing on each platform */}
            {stages.map((st, i) => (
              <div
                key={st.word + i}
                className={`jr__figure${i === active ? " is-active" : ""}`}
                style={{ left: pct(PLAT[i].x, W), bottom: pct(H - PLAT[i].y + 6, H), "--i": i } as CSSProperties}
                aria-hidden="true"
              >
                <div className="jr__figure-inner">
                  <Photo name={st.image} alt="" sizes="(min-width: 900px) 9vw, 22vw" />
                </div>
              </div>
            ))}

            {/* step cards */}
            {stages.map((st, i) => (
              <button
                key={st.word + i}
                type="button"
                className={`jr__card${i === active ? " is-active" : ""}`}
                style={{ left: pct(PLAT[i].x - 128, W), top: pct(PLAT[i].y + 22, H), "--i": i } as CSSProperties}
                onClick={() => pick(i)}
                aria-label={`Step ${i + 1}: ${st.word}`}
              >
                <span className="jr__card-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="jr__card-body">
                  <strong>{st.word}</strong>
                  <span>{st.card}</span>
                </span>
                <Icon name="arrow" className="i jr__card-arrow" />
              </button>
            ))}
          </div>
        </div>

        <article className="jr__detail">
          <div className="jr__tabs" role="tablist" aria-label="The four steps of the journey">
            {stages.map((st, i) => (
              <button
                key={st.word + i}
                type="button"
                role="tab"
                id={`jr-tab-${i}`}
                aria-selected={i === active}
                aria-controls="jr-panel"
                tabIndex={i === active ? 0 : -1}
                className={i === active ? "is-active" : ""}
                onClick={() => pick(i)}
                onKeyDown={(e) => {
                  const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                  if (!d) return;
                  e.preventDefault();
                  const n = (active + d + stages.length) % stages.length;
                  pick(n);
                  document.getElementById(`jr-tab-${n}`)?.focus();
                }}
              >
                <span className="jr__tab-num">{String(i + 1).padStart(2, "0")}</span>
                {st.word}
              </button>
            ))}
          </div>

          <div className="jr__panel" id="jr-panel" role="tabpanel" aria-labelledby={`jr-tab-${active}`}>
            <div className="jr__detail-body" key={s.word + active}>
            <h3 className="jr__detail-title">{s.title}</h3>
            <p className="jr__detail-text">
              <Inline text={s.text} />
            </p>

            <div className="jr__points">
              <div className="jr__points-col">
                <p className="jr__points-label">{c.child_label}</p>
                <ul className="jr__list jr__list--child">
                  {s.child.map((t, k) => <li key={t + k} style={{ "--k": k } as CSSProperties}><Inline text={t} /></li>)}
                </ul>
              </div>
              <div className={`jr__points-col jr__fold${more ? " is-open" : ""}`} id="jr-more">
                <p className="jr__points-label">{c.teacher_label}</p>
                <ul className="jr__list jr__list--teacher">
                  {s.teacher.map((t, k) => <li key={t + k} style={{ "--k": k + 3 } as CSSProperties}><Inline text={t} /></li>)}
                </ul>
              </div>
            </div>

            <div className={`jr__skills jr__fold${more ? " is-open" : ""}`}>
              <span className="jr__points-label">{c.skills_label}</span>
              {s.skills.map((k, n) => <span key={k + n} className="jr__skill">{k}</span>)}
            </div>

            <button type="button" className="jr__more" aria-expanded={more} aria-controls="jr-more" onClick={() => setMore((m) => !m)}>
              {more ? c.less_label : c.more_label}
              <svg viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>
            </button>

            <p className="jr__water">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3.5c3.5 4.2 6 7.6 6 10.5a6 6 0 0 1-12 0c0-2.9 2.5-6.3 6-10.5Z" /><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" />
              </svg>
              <span>
                <small>{c.example_label}</small>&ldquo;{s.water}&rdquo;
              </span>
            </p>
          </div>
          </div>
        </article>
      </div>

      {/* What the child becomes */}
      <div className="container jr__outcome">
        <div className="jr__outcome-head">
          <h3>{c.outcome_title}</h3>
          {c.outcome_text ? (
            <p>
              <Inline text={c.outcome_text} />
            </p>
          ) : null}
        </div>
        <ul className="jr__qualities">
          {c.qualities.map((o, i) => (
            <li key={o.title + i} className={`jr__quality jr__quality--${tones[i % tones.length]}`} style={{ "--i": i } as CSSProperties}>
              <span className="jr__quality-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{glyphs[o.icon]}</svg>
              </span>
              <strong>{o.title}</strong>
              <span>
                <Inline text={o.text} />
              </span>
            </li>
          ))}
        </ul>
        <div className="jr__outcome-aside">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z" /><path d="M5 19 13 11" />
          </svg>
          {c.outcome_aside ? (
            <p>
              <Inline text={c.outcome_aside} />
            </p>
          ) : null}
          {c.outcome_link.label && c.outcome_link.href ? (
            <a className="link-arrow" href={c.outcome_link.href}>
              {c.outcome_link.label} <Icon name="arrow" />
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
