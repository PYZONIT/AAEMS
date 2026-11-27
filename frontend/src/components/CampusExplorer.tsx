"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { levels, roomKind, zones, type Facility } from "@/data/facilities";
import { imageSrc, imageSrcSet, images } from "@/data/images";
import type { Campus3D, Pick, Target } from "@/lib/campus3d";
import { site } from "@/lib/site";
import Icon from "./Icon";

const pad = (n: number) => String(n).padStart(2, "0");
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const ROOM_COLORS = { class: "#9bbfa6", library: "#d8c394", lab: "#7fb6c9" } as const;

type View = { level: number | null; space: number | null };

/** The storey a space is shown on when it is opened straight from the list. */
const homeLevel = (facility: Facility) => {
  const found = levels.findIndex((level) => level.spaces.includes(facility.slug));
  return found < 0 ? null : found;
};
/** Where the 3D camera goes for a view. Spaces whose position is not known get the wide view. */
const targetOf = (view: View, facilities: Facility[]): Target => {
  if (view.space === null) return view.level === null ? { kind: "overview" } : { kind: "level", level: view.level };
  const facility = facilities[view.space];
  const level = view.level ?? homeLevel(facility);
  if (level !== null && roomKind[facility.slug]) return { kind: "level", level };
  return facility.slug === "sports-grounds" ? { kind: "grounds" } : { kind: "wide" };
};
/** Which outline lights up on the aerial photograph for a space. */
const areaOf = (facility: Facility) => (roomKind[facility.slug] ? "building" : facility.slug === "sports-grounds" ? "grounds" : null);

/**
 * Interactive campus explorer.
 *
 * The stage is a real-time 3D model of the school building at dusk (lib/campus3d.ts).
 * It opens through parting cloud, can be dragged to rotate, and its storeys light up
 * under the pointer. Choosing a level lifts the storeys above it away and looks down
 * into that floor; choosing a space opens its photographs and description.
 *
 * Without WebGL, or with reduced motion, the stage is the aerial photograph with
 * outlines that light up instead; the spaces and their content are the same.
 *
 * Keyboard: Escape steps back; ← → move between spaces; ↑ ↓ move between levels.
 */
export default function CampusExplorer({ facilities }: { facilities: Facility[] }) {
  const [view, setView] = useState<View>({ level: null, space: null });
  const [photo, setPhoto] = useState(0);
  const [hover, setHover] = useState<number | null>(null); // a space, by index
  const [hoverLevel, setHoverLevel] = useState<number | null>(null);
  const [hoverGrounds, setHoverGrounds] = useState(false);
  const [want3d, setWant3d] = useState(true);
  const [is3d, setIs3d] = useState(false);

  const root = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const layers = useRef<HTMLDivElement>(null);
  const model = useRef<Campus3D | null>(null);
  const pins = useRef(new Map<string, HTMLButtonElement>());
  const busy = useRef(false);
  const first = useRef(true);
  const live = useRef(view);
  const goRef = useRef<(next: View) => void>(() => {});

  const state = view.space !== null ? "detail" : view.level !== null ? "level" : "overview";
  const indexOf = useCallback((slug: string) => facilities.findIndex((f) => f.slug === slug), [facilities]);
  const grounds = indexOf("sports-grounds");

  /** Leaves the current view, then swaps to the next one. */
  const go = useCallback(
    (next: View) => {
      if (busy.current || (next.level === view.level && next.space === view.space)) return;
      const swap = () => {
        setPhoto(0);
        setHover(null);
        setHoverLevel(null);
        setHoverGrounds(false);
        setView(next);
      };
      if (!site.motion || !layers.current) return swap();
      busy.current = true;
      const leaving = layers.current.querySelectorAll("[data-ex-in]:not([hidden] *)");
      gsap.to(leaving, { opacity: 0, y: -14, duration: 0.38, ease: "power2.in", stagger: 0.02, onComplete: swap });
    },
    [view],
  );
  useEffect(() => {
    live.current = view;
    goRef.current = go;
  }, [view, go]);

  /* The 3D model: loaded when the explorer comes near the screen */
  useEffect(() => {
    const host = scene.current;
    const stage = root.current;
    if (!want3d || !host || !stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const registry = pins.current;
    let cancelled = false;
    let played = false;
    const watcher = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        if (!model.current) {
          const { Campus3D, canRender3D } = await import("@/lib/campus3d");
          if (cancelled || model.current) return;
          if (!canRender3D()) return setWant3d(false);
          try {
            model.current = new Campus3D(host, {
              anchors: (anchors) => {
                for (const anchor of anchors) {
                  const pin = registry.get(anchor.id);
                  if (!pin) continue;
                  pin.style.left = `${anchor.x}px`;
                  pin.style.top = `${anchor.y}px`;
                  pin.style.visibility = anchor.visible ? "" : "hidden";
                }
              },
              hover: (pick: Pick) => {
                setHoverLevel(pick?.kind === "level" ? pick.level : null);
                setHoverGrounds(pick?.kind === "grounds");
              },
              pick: (pick) => {
                if (live.current.space !== null) return;
                if (pick.kind === "level") goRef.current({ level: pick.level, space: null });
                else goRef.current({ level: null, space: grounds });
              },
            });
          } catch {
            return setWant3d(false); // no WebGL context: stay with the photograph
          }
          gsap.set(host, { clearProps: "transform" });
          setIs3d(true);
          const now = live.current;
          if (now.level !== null || now.space !== null) {
            played = true;
            model.current.go(targetOf(now, facilities), now.space !== null ? "right" : "left", true);
          }
        }
        // The cloud opening plays once, when most of the stage is on screen
        if (!played && entry.intersectionRatio > 0.4) {
          played = true;
          model.current.intro();
        }
        if (played) watcher.disconnect();
      },
      { rootMargin: "400px 0px", threshold: [0, 0.4, 0.75] },
    );
    watcher.observe(stage);
    return () => {
      cancelled = true;
      watcher.disconnect();
      model.current?.dispose();
      model.current = null;
      setIs3d(false);
      registry.forEach((pin) => pin.removeAttribute("style"));
    };
  }, [want3d, facilities, grounds]);

  /* What is under the pointer in the lists lights up in the model */
  useEffect(() => {
    const campus = model.current;
    if (!campus || !is3d) return;
    if (hoverLevel !== null) return campus.hover({ kind: "level", level: hoverLevel });
    if (hoverGrounds || hover === grounds) return campus.hover({ kind: "grounds" });
    if (hover !== null && roomKind[facilities[hover].slug]) return campus.hover({ kind: "level", level: view.level ?? homeLevel(facilities[hover]) ?? 0 });
    campus.hover(null);
  }, [hover, hoverLevel, hoverGrounds, is3d, facilities, grounds, view.level]);

  /* Photograph mode: the picture leans a little with the pointer, so the scene has depth */
  useEffect(() => {
    const stage = root.current;
    const sheet = plate.current;
    if (!stage || !sheet || is3d || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      if (!site.motion) return;
      const box = stage.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      gsap.to(sheet, { xPercent: -x * 2.2, yPercent: -y * 2.2, rotateY: x * 2.4, rotateX: -y * 2.4, duration: 1.4, ease: "power3.out", overwrite: "auto" });
    };
    stage.addEventListener("pointermove", move);
    return () => {
      stage.removeEventListener("pointermove", move);
      gsap.set(sheet, { clearProps: "transform" });
    };
  }, [is3d]);

  /* Enter the new view */
  useIsoLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const stage = root.current;
    if (!stage || !scene.current || !layers.current) return;
    const facility = view.space === null ? null : facilities[view.space];

    model.current?.go(targetOf(view, facilities), view.space !== null ? "right" : "left");

    const entering = layers.current.querySelectorAll("[data-ex-in]:not([hidden] *)");
    const win = layers.current.querySelector(".explorer__window:not([hidden] *)");
    if (!site.motion) {
      gsap.set(layers.current.querySelectorAll("[data-ex-in], .explorer__window"), { clearProps: "all" });
      busy.current = false;
    } else {
      const tl = gsap.timeline({ onComplete: () => void (busy.current = false) });
      if (!model.current) {
        const origin = facility?.pin ?? { x: 50, y: 45 };
        tl.to(scene.current, { scale: facility ? (facility.pin ? 1.7 : 1.25) : 1, transformOrigin: `${origin.x}% ${origin.y}%`, duration: 1.6, ease: "expo.inOut" }, 0);
      }
      if (win) {
        tl.fromTo(win, { opacity: 1, y: 0, clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut", clearProps: "clipPath" }, 0.15).fromTo(
          win.querySelectorAll("img"),
          { scale: 1.35 },
          { scale: 1, duration: 1.9, ease: "expo.out" },
          0.15,
        );
      }
      tl.fromTo(entering, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.055, ease: "power3.out" }, model.current ? 0.55 : 0.45);
    }

    // Keep the address in step so a view can be linked to directly
    const hash = facility ? `#${facility.slug}` : view.level !== null ? `#level-${view.level + 1}` : "#explorer";
    if (window.location.hash !== hash) window.history.replaceState(null, "", hash);

    // Move focus with the view
    const heading = layers.current.querySelector<HTMLElement>("[data-ex-focus]:not([hidden] *)");
    heading?.focus({ preventScroll: true });
    if (state !== "overview" && (stage.getBoundingClientRect().top < -40 || window.matchMedia("(max-width: 899px)").matches)) site.scrollTo(stage);
    site.refresh();
  }, [view, facilities]);

  /* Deep links: /campus#library-reading-room opens that space, /campus#level-2 that level */
  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash;
      const space = facilities.findIndex((f) => `#${f.slug}` === hash);
      const level = /^#level-[123]$/.test(hash) ? Number(hash.slice(-1)) - 1 : null;
      if (space >= 0) setView({ level: null, space });
      else if (level !== null) setView({ level, space: null });
    };
    const frame = window.requestAnimationFrame(fromHash);
    window.addEventListener("hashchange", fromHash);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", fromHash);
    };
  }, [facilities]);

  const back = useCallback(() => go(view.space !== null && view.level !== null ? { level: view.level, space: null } : { level: null, space: null }), [go, view]);

  /* Keyboard */
  useEffect(() => {
    if (state === "overview") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (target && !root.current?.contains(target) && target !== document.body) return;
      const total = facilities.length;
      if (e.key === "Escape") back();
      if (view.space !== null && e.key === "ArrowRight") go({ level: null, space: (view.space + 1) % total });
      if (view.space !== null && e.key === "ArrowLeft") go({ level: null, space: (view.space - 1 + total) % total });
      if (state === "level" && view.level !== null && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        go({ level: Math.min(levels.length - 1, Math.max(0, view.level + (e.key === "ArrowUp" ? 1 : -1))), space: null });
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [state, view, facilities.length, go, back]);

  const aerial = images["hero-aerial"];
  const total = facilities.length;
  const shown = hover ?? view.space;
  const lit = hoverLevel !== null || view.level !== null ? "building" : hoverGrounds ? "grounds" : shown === null ? null : areaOf(facilities[shown]);
  const elsewhere = facilities.map((f, i) => ({ f, i })).filter(({ f }) => !roomKind[f.slug] && f.slug !== "sports-grounds");
  const hot = hover !== null || hoverLevel !== null || hoverGrounds;

  const spaceButton = (f: Facility, i: number) => (
    <button
      type="button"
      className={`explorer__item${hover === i ? " is-hot" : ""}`}
      onClick={() => go({ level: view.level, space: i })}
      onMouseEnter={() => setHover(i)}
      onMouseLeave={() => setHover(null)}
      onFocus={() => setHover(i)}
      onBlur={() => setHover(null)}
      data-ex-open={i}
    >
      <span>
        {roomKind[f.slug] && is3d ? <i className="explorer__dot" style={{ background: ROOM_COLORS[roomKind[f.slug]] }} aria-hidden="true"></i> : null}
        {f.name}
      </span>
      <Icon name="arrow" />
    </button>
  );

  return (
    <section className="explorer surface-forest-deep" id="explorer" ref={root} aria-labelledby="explorer-title" data-state={state} data-hover={hot ? "" : undefined} data-3d={is3d ? "" : undefined}>
      <div className="explorer__stage">
        {/* The stage: the 3D model's canvas is added here; the photograph is the fallback */}
        <div className="explorer__scene" ref={scene} style={{ "--ratio": `${aerial.w} / ${aerial.h}` } as CSSProperties}>
          <div className="explorer__plate" ref={plate}>
            <img src={imageSrc("hero-aerial", 1500)} srcSet={imageSrcSet("hero-aerial")} sizes="(min-width: 900px) 100vw, 140vw" alt={aerial.alt} width={aerial.w} height={aerial.h} decoding="async" />
            {/* Outlines traced over the photograph: the part of the campus in question lights up */}
            <svg className="explorer__areas" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-lit={lit ?? undefined}>
              <g data-area="building">
                <polygon points="12,25.5 32.5,16.5 50.5,17.5 50.5,31.5 41,37 20,46.5 12.5,37" />
                <polygon points="49.6,10.5 59.6,11.5 59.6,33.5 50.4,34.5" />
                <polygon points="58.5,17.5 86.5,20 97,22 97,45.5 86.5,48 58.5,34.5" />
              </g>
              <g data-area="grounds">
                <polygon points="8,74 41,52.5 65,44.5 100,49 100,100 8,100" />
              </g>
            </svg>
            {!is3d
              ? facilities.map((f, i) =>
                  f.pin ? (
                    <button
                      key={f.slug}
                      type="button"
                      className={`explorer__pin${hover === i ? " is-hot" : ""}`}
                      style={{ left: `${f.pin.x}%`, top: `${f.pin.y}%` }}
                      onClick={() => go({ level: null, space: i })}
                      onMouseEnter={() => setHover(i)}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(i)}
                      onBlur={() => setHover(null)}
                      tabIndex={state === "overview" ? 0 : -1}
                      data-cursor="Enter"
                    >
                      <span className="explorer__pin-dot" aria-hidden="true"></span>
                      <span className="explorer__pin-label">{f.name}</span>
                    </button>
                  ) : null,
                )
              : null}
          </div>
          {is3d ? (
            <>
              <button
                type="button"
                className={`explorer__pin${hoverLevel !== null ? " is-hot" : ""}`}
                ref={(el) => void (el ? pins.current.set("building", el) : pins.current.delete("building"))}
                onClick={() => go({ level: 0, space: null })}
                tabIndex={-1}
                data-cursor="Open"
              >
                <span className="explorer__pin-dot" aria-hidden="true"></span>
                <span className="explorer__pin-label">School building · 3 levels</span>
              </button>
              <button
                type="button"
                className={`explorer__pin${hoverGrounds || hover === grounds ? " is-hot" : ""}`}
                ref={(el) => void (el ? pins.current.set("grounds", el) : pins.current.delete("grounds"))}
                onClick={() => go({ level: null, space: grounds })}
                tabIndex={-1}
                data-cursor="Open"
              >
                <span className="explorer__pin-dot" aria-hidden="true"></span>
                <span className="explorer__pin-label">Sports grounds</span>
              </button>
            </>
          ) : null}
        </div>
        <div className="explorer__shade" aria-hidden="true"></div>
        <div className="explorer__grain" aria-hidden="true"></div>

        <div className="explorer__layers" ref={layers}>
          {/* Overview */}
          <div className="explorer__overview container" hidden={state !== "overview"}>
            <div className="explorer__intro" data-ex-in>
              <p className="eyebrow eyebrow--light">Campus Explorer</p>
              <h2 id="explorer-title">
                Step Inside <em>the Campus.</em>
              </h2>
              <p>{is3d ? "Drag the model to look around. Choose a level of the school building, or a place on the campus, to step inside." : "Choose a space to see where learning happens at AAEMS — in the classroom, and well beyond it."}</p>
            </div>

            {is3d ? (
              <nav className="explorer__levels" aria-label="School building and campus" data-ex-in>
                <p className="explorer__levels-head">School building</p>
                <ol reversed>
                  {levels
                    .map((level, i) => ({ level, i }))
                    .reverse()
                    .map(({ level, i }) => (
                      <li key={level.label}>
                        <button
                          type="button"
                          className={`explorer__level${hoverLevel === i ? " is-hot" : ""}`}
                          onClick={() => go({ level: i, space: null })}
                          onMouseEnter={() => setHoverLevel(i)}
                          onMouseLeave={() => setHoverLevel(null)}
                          onFocus={() => setHoverLevel(i)}
                          onBlur={() => setHoverLevel(null)}
                        >
                          <span className="numeral">{pad(i + 1)}</span>
                          <span>
                            <strong>{level.label}</strong>
                            <small>{level.name}</small>
                          </span>
                          <Icon name="arrow" />
                        </button>
                      </li>
                    ))}
                </ol>
                <p className="explorer__levels-head">On the campus</p>
                <ul>
                  <li>{spaceButton(facilities[grounds], grounds)}</li>
                  {elsewhere.map(({ f, i }) => (
                    <li key={f.slug}>{spaceButton(f, i)}</li>
                  ))}
                </ul>
              </nav>
            ) : (
              <nav className="explorer__rail" aria-label="Campus spaces" data-ex-in>
                <ol>
                  {zones.map((zone, z) => {
                    const items = facilities.map((f, i) => ({ f, i })).filter(({ f }) => f.zone === zone.id);
                    if (!items.length) return null;
                    return (
                      <li className="explorer__zone" key={zone.id}>
                        <p className="explorer__zone-head">
                          <span className="numeral" aria-hidden="true">
                            {pad(z + 1)}
                          </span>
                          <span>
                            <strong>{zone.label}</strong>
                            <small>{zone.line}</small>
                          </span>
                        </p>
                        <ul>
                          {items.map(({ f, i }) => (
                            <li key={f.slug}>{spaceButton(f, i)}</li>
                          ))}
                        </ul>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            )}

            <div className="explorer__views" role="group" aria-label="View" data-ex-in>
              <button type="button" className={want3d ? "is-on" : ""} aria-pressed={want3d} onClick={() => setWant3d(true)}>
                3D model
              </button>
              <button type="button" className={want3d ? "" : "is-on"} aria-pressed={!want3d} onClick={() => setWant3d(false)}>
                Aerial photo
              </button>
            </div>

            {/* A preview of the space under the pointer */}
            <div className="explorer__peek" aria-hidden="true">
              {facilities.map((f, i) => (
                <img key={f.slug} className={hover === i ? "is-on" : ""} src={f.images[0].src} alt="" loading="lazy" decoding="async" />
              ))}
            </div>
          </div>

          {/* A level of the building */}
          <div className="explorer__floor container" hidden={state !== "level"}>
            {levels.map((level, i) => (
              <article className="explorer__floor-panel" key={level.label} hidden={view.level !== i || state !== "level"} aria-labelledby={`floor-${i}`}>
                <p className="explorer__floor-num numeral" aria-hidden="true" data-ex-in>
                  {pad(i + 1)}
                </p>
                <p className="eyebrow eyebrow--light" data-ex-in>
                  {level.label} &nbsp;·&nbsp; School building
                </p>
                <h3 id={`floor-${i}`} tabIndex={-1} data-ex-focus data-ex-in>
                  {level.name}
                </h3>
                <p className="explorer__text" data-ex-in>
                  {level.text}
                </p>
                <ul className="explorer__floor-spaces" data-ex-in>
                  {level.spaces.map((slug) => {
                    const index = indexOf(slug);
                    return index < 0 ? null : <li key={slug}>{spaceButton(facilities[index], index)}</li>;
                  })}
                </ul>
                <p className="note" data-ex-in>
                  The room layout in the model is illustrative.
                </p>
              </article>
            ))}
            <div className="explorer__picker" role="group" aria-label="Level" data-ex-in>
              {levels
                .map((level, i) => ({ level, i }))
                .reverse()
                .map(({ level, i }) => (
                  <button type="button" key={level.label} className={view.level === i ? "is-on" : ""} aria-pressed={view.level === i} onClick={() => go({ level: i, space: null })}>
                    <span className="visually-hidden">{level.label}</span>
                    <span aria-hidden="true">{pad(i + 1)}</span>
                  </button>
                ))}
            </div>
            <div className="explorer__controls" data-ex-in>
              <button type="button" className="btn btn--sm btn--ghost-light explorer__back" onClick={back}>
                Whole building <Icon name="close" />
              </button>
            </div>
          </div>

          {/* A space */}
          <div className="explorer__detail container" hidden={state !== "detail"}>
            {facilities.map((f, i) => {
              const zone = zones.find((z) => z.id === f.zone);
              const on = view.space === i;
              return (
                <article className="explorer__space" key={f.slug} hidden={!on} data-ex-item={i} aria-labelledby={`space-${f.slug}`}>
                  <div className="explorer__window">
                    {f.images.map((img, p) => (
                      <img key={img.src} className={on && photo === p ? "is-on" : ""} src={img.src} srcSet={img.srcSet} sizes="(min-width: 900px) 42vw, 92vw" alt={on && photo === p ? img.alt : ""} loading="lazy" decoding="async" />
                    ))}
                  </div>

                  <div className="explorer__panel">
                    <p className="explorer__count" data-ex-in>
                      <span className="numeral">{pad(i + 1)}</span> / {pad(total)}
                      <span className="explorer__zone-tag">{zone?.label}</span>
                    </p>
                    <p className="explorer__tagline" data-ex-in>
                      {f.tagline}
                    </p>
                    <h3 id={`space-${f.slug}`} tabIndex={-1} data-ex-focus data-ex-in>
                      {f.name}
                    </h3>
                    <p className="explorer__text" data-ex-in>
                      {f.description}
                    </p>
                    <ul className="ticks" data-ex-in>
                      {f.features.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                    {f.images.length > 1 ? (
                      <div className="explorer__thumbs" role="group" aria-label={`Photographs of ${f.name}`} data-ex-in>
                        {f.images.map((img, p) => (
                          <button key={img.src} type="button" className={photo === p ? "is-on" : ""} aria-pressed={photo === p} onClick={() => setPhoto(p)}>
                            <img src={img.src} alt="" loading="lazy" decoding="async" />
                            <span className="visually-hidden">
                              Photograph {p + 1}: {img.alt}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : null}
                    {f.note ? (
                      <p className="note" data-ex-in>
                        {f.note}
                      </p>
                    ) : null}
                  </div>
                </article>
              );
            })}

            <div className="explorer__controls" data-ex-in>
              <button type="button" className="btn btn--sm btn--ghost-light explorer__back" onClick={back}>
                {view.level !== null ? levels[view.level].label : "Campus overview"} <Icon name="close" />
              </button>
              <div className="explorer__steps">
                <button type="button" className="lightbox__btn explorer__prev" onClick={() => view.space !== null && go({ level: null, space: (view.space - 1 + total) % total })}>
                  <span className="visually-hidden">Previous space</span>
                  <Icon name="arrow" />
                </button>
                <button type="button" className="lightbox__btn" onClick={() => view.space !== null && go({ level: null, space: (view.space + 1) % total })}>
                  <span className="visually-hidden">Next space</span>
                  <Icon name="arrow" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
