"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import type { CampusContent } from "@/content/types";
import { roomKind, zones as zoneList, type Facility } from "@/data/facilities";
import { picture } from "@/data/images";
import { site } from "@/lib/site";
import Icon from "./Icon";
import { Inline } from "./Text";

const pad = (n: number) => String(n).padStart(2, "0");
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Which outline lights up on the aerial photograph for a space. */
const areaOf = (facility: Facility) => (roomKind[facility.slug] ? "building" : facility.slug === "sports-grounds" ? "grounds" : null);

type Geo = { x: number; y: number; r: number };
const circle = (r: number, g: Geo) => `circle(${Math.round(r)}px at ${Math.round(g.x)}px ${Math.round(g.y)}px)`;
const lensMedia = "(hover: hover) and (pointer: fine) and (min-width: 900px)";
/** The box the photograph sits in while it is shown through the lens: the photograph fits the lens. */
const boxOf = (g: Geo) => ({
  left: g.x - g.r,
  top: g.y - g.r,
  width: g.r * 2,
  height: g.r * 2,
});
const FRAME_PROPS = "left,top,width,height";

/**
 * Campus explorer: a tour of the school, built on the aerial photograph.
 *
 * Overview: the aerial photograph with pins and an index of spaces. Pointing at a space
 * opens a lens on the photograph that looks into it. Choosing it, the lens grows to fill
 * the stage and the visitor is inside: full-screen photographs, the description, a strip
 * that tracks the tour, and the next space waiting at the bottom. Moving between spaces
 * wipes one photograph over the last.
 *
 * Keyboard: Escape steps back; ← → move between spaces.
 *
 * The wording around the spaces (`copy`) is edited under Website pages → Explore the Campus; the spaces
 * under Facilities. The aerial photograph stays fixed: each space's pin is placed on it.
 */
export default function CampusExplorer({ facilities, copy }: { facilities: Facility[]; copy: CampusContent["explorer"] }) {
  /* The five groups, named as edited */
  const zones = zoneList.map((z) => ({ ...z, label: copy[`zone_${z.id}`], line: copy[`zone_${z.id}_line`] }));
  const [space, setSpace] = useState<number | null>(null);
  const [photo, setPhoto] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [lensIdx, setLensIdx] = useState<number | null>(null); // what the lens shows (kept while it closes)
  const [seen, setSeen] = useState<Set<number>>(() => new Set());

  const root = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const portal = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const layers = useRef<HTMLDivElement>(null);
  const pins = useRef(new Map<number, HTMLElement>());
  const busy = useRef(false);
  const first = useRef(true);
  const lensOpen = useRef(false);
  const lensGeoRef = useRef<Geo | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const prevSpace = useRef<number | null>(null);

  const state = space !== null ? "detail" : "overview";
  const total = facilities.length;

  /** Where the lens sits for a space: on its pin where there is one, kept clear of the index. */
  const geoFor = useCallback((i: number): Geo => {
    const stage = stageRef.current!.getBoundingClientRect();
    const rail = layers.current?.querySelector(".explorer__rail")?.getBoundingClientRect();
    // Keep the lens on the part of the stage that is on screen, clear of the header
    const top = Math.max(0, -stage.top) + 96;
    const bottom = Math.min(stage.height, window.innerHeight - stage.top) - 52; // the name tag sits on the rim
    const r = Math.max(110, Math.min(stage.width * 0.19, (bottom - top) * 0.44));
    const left = rail && rail.width ? rail.right - stage.left + 48 : stage.width * 0.44;
    const dot = pins.current.get(i)?.querySelector(".explorer__pin-dot")?.getBoundingClientRect();
    let x = dot ? dot.left + dot.width / 2 - stage.left : left + (stage.width - left) * 0.52;
    let y = dot ? dot.top + dot.height / 2 - stage.top : stage.height * 0.54;
    x = Math.min(Math.max(x, left + r), stage.width - r - 32);
    y = Math.min(Math.max(y, top + r), bottom - r);
    return { x, y, r };
  }, []);

  const markSeen = useCallback((i: number) => setSeen((s) => (s.has(i) ? s : new Set(s).add(i))), []);
  /** Pointing at a space (or leaving it): the lens follows. */
  const point = useCallback(
    (i: number | null) => {
      setHover(i);
      if (i === null) return;
      setLensIdx(i);
      markSeen(i);
    },
    [markSeen],
  );

  /** Leaves the current view, then swaps to the next one. */
  const go = useCallback(
    (next: number | null) => {
      if (busy.current || next === space) return;
      if (next !== null) markSeen(next);
      const swap = () => {
        setPhoto(0);
        setHover(null);
        setSpace(next);
      };
      if (!site.motion || !layers.current) return swap();
      busy.current = true;
      const leaving = layers.current.querySelectorAll("[data-ex-in]:not([hidden] *)");
      gsap.to(leaving, {
        opacity: 0,
        y: -14,
        duration: 0.38,
        ease: "power2.in",
        stagger: 0.02,
        onComplete: swap,
      });
    },
    [space, markSeen],
  );

  /* The stage can grow taller than the screen with its content: the aerial photograph
     must cover all of it, so the stage's height is handed to the CSS */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const sync = () => stage.style.setProperty("--stage-h", `${stage.offsetHeight}px`);
    sync();
    const watcher = new ResizeObserver(sync);
    watcher.observe(stage);
    return () => watcher.disconnect();
  }, []);

  /* The aerial photograph leans a little with the pointer, so the scene has depth */
  useEffect(() => {
    const stage = root.current;
    const sheet = plate.current;
    if (!stage || !sheet || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      if (!site.motion) return;
      const box = stage.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      gsap.to(sheet, {
        xPercent: -x * 2.2,
        yPercent: -y * 2.2,
        rotateY: x * 2.4,
        rotateX: -y * 2.4,
        duration: 1.4,
        ease: "power3.out",
        overwrite: "auto",
      });
    };
    stage.addEventListener("pointermove", move);
    return () => {
      stage.removeEventListener("pointermove", move);
      gsap.set(sheet, { clearProps: "transform" });
    };
  }, []);

  /* The lens: pointing at a space opens a window onto it over the aerial photograph */
  useEffect(() => {
    const view = portal.current;
    const ring = lens.current;
    const sheet = frame.current;
    if (!view || !ring || !sheet || state !== "overview" || !window.matchMedia(lensMedia).matches) return;
    window.clearTimeout(closeTimer.current);
    const motion = site.motion;
    if (hover === null) {
      if (!lensOpen.current) return;
      closeTimer.current = window.setTimeout(() => {
        const g = lensGeoRef.current;
        lensOpen.current = false;
        if (!g) return;
        gsap.to(view, {
          clipPath: circle(0, g),
          duration: motion ? 0.6 : 0,
          ease: "power3.in",
          overwrite: true,
        });
        gsap.to(ring, {
          autoAlpha: 0,
          scale: 0.6,
          duration: motion ? 0.45 : 0,
          ease: "power2.in",
          overwrite: true,
        });
      }, 140);
      return;
    }
    const g = geoFor(hover);
    lensGeoRef.current = g;
    const place = { left: g.x, top: g.y, width: g.r * 2, height: g.r * 2 };
    if (!lensOpen.current) {
      gsap.set(view, { clipPath: circle(0, g) });
      gsap.set(sheet, boxOf(g));
      gsap.set(ring, { ...place, autoAlpha: 0, scale: 0.6 });
    }
    lensOpen.current = true;
    gsap.to(view, {
      clipPath: circle(g.r, g),
      duration: motion ? 0.9 : 0,
      ease: "expo.out",
      overwrite: true,
    });
    gsap.to(sheet, {
      ...boxOf(g),
      duration: motion ? 0.9 : 0,
      ease: "expo.out",
      overwrite: true,
    });
    gsap.to(ring, {
      ...place,
      autoAlpha: 1,
      scale: 1,
      duration: motion ? 0.9 : 0,
      ease: "expo.out",
      overwrite: true,
    });
  }, [hover, state, geoFor, markSeen]);

  /* Enter the new view */
  useIsoLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const stage = root.current;
    const view = portal.current;
    const sheet = frame.current;
    if (!stage || !scene.current || !layers.current || !view || !sheet || !stageRef.current) return;
    const wide = window.matchMedia("(min-width: 900px)").matches;
    const facility = space === null ? null : facilities[space];
    const from = prevSpace.current;
    prevSpace.current = space;
    const motion = site.motion;
    const box = stageRef.current.getBoundingClientRect();
    const full = Math.hypot(box.width, box.height);

    window.clearTimeout(closeTimer.current);
    const entering = layers.current.querySelectorAll("[data-ex-in]:not([hidden] *)");
    const tl = gsap.timeline({ onComplete: () => void (busy.current = false) });

    if (space !== null) {
      // Inside a space: the lens grows to fill the stage, or the next space wipes in
      const wasOpen = lensOpen.current && lensGeoRef.current !== null;
      const g = wasOpen ? lensGeoRef.current! : geoFor(space);
      lensGeoRef.current = g;
      lensOpen.current = false;
      gsap.to(lens.current, {
        autoAlpha: 0,
        scale: 1.4,
        duration: motion ? 0.6 : 0,
        ease: "power2.out",
        overwrite: true,
      });
      if (from === null) {
        if (!wasOpen) gsap.set(view, { clipPath: circle(0, g) });
        tl.to(
          view,
          {
            clipPath: circle(full, g),
            duration: motion ? 1.3 : 0,
            ease: "expo.inOut",
            overwrite: true,
          },
          0,
        );
        // the photograph grows out of the lens to fill the stage
        if (wide) {
          if (!wasOpen) gsap.set(sheet, boxOf(g));
          tl.to(
            sheet,
            {
              left: 0,
              top: 0,
              width: box.width,
              height: box.height,
              duration: motion ? 1.3 : 0,
              ease: "expo.inOut",
              overwrite: true,
              clearProps: FRAME_PROPS,
            },
            0,
          );
        } else gsap.set(sheet, { clearProps: FRAME_PROPS });
        const origin = facility?.pin ?? { x: 50, y: 45 };
        if (motion)
          tl.to(
            scene.current,
            {
              scale: facility?.pin ? 1.5 : 1.2,
              transformOrigin: `${origin.x}% ${origin.y}%`,
              duration: 1.6,
              ease: "expo.inOut",
            },
            0,
          );
      } else if (motion) {
        const shot = view.querySelector<HTMLElement>(`[data-shot="${space}"]`);
        const old = view.querySelector<HTMLElement>(`[data-shot="${from}"]`);
        const forward = (space - from + total) % total <= total / 2;
        if (old) gsap.set(old, { opacity: 1, zIndex: 1 });
        if (shot) {
          gsap.set(shot, { zIndex: 2 });
          tl.fromTo(
            shot,
            {
              clipPath: forward ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)",
            },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.15,
              ease: "expo.inOut",
              clearProps: "clipPath,zIndex",
            },
            0,
          );
        }
        if (old) tl.set(old, { clearProps: "opacity,zIndex" });
      }
    } else {
      // Back to the overview: the window closes down onto the space it showed
      const g = lensGeoRef.current ?? {
        x: box.width * 0.7,
        y: box.height * 0.5,
        r: 0,
      };
      tl.to(
        view,
        {
          clipPath: circle(0, g),
          duration: motion ? 1.1 : 0,
          ease: "expo.inOut",
        },
        0,
      );
      if (wide && g.r) tl.to(sheet, { ...boxOf(g), duration: motion ? 1.1 : 0, ease: "expo.inOut" }, 0);
      if (motion) tl.to(scene.current, { scale: 1, duration: 1.4, ease: "expo.inOut" }, 0);
      else gsap.set(scene.current, { scale: 1 });
    }

    if (motion) tl.fromTo(entering, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.055, ease: "power3.out" }, from === null || space === null ? 0.55 : 0.4);
    else
      gsap.set(layers.current.querySelectorAll("[data-ex-in]"), {
        clearProps: "all",
      });

    // Keep the address in step so a space can be linked to directly. (Never stamp
    // "#explorer" onto a page that had no hash: on load it would send the visitor
    // straight past everything above the explorer.)
    const hash = facility ? `#${facility.slug}` : "#explorer";
    const current = window.location.hash;
    if (current !== hash && !(hash === "#explorer" && !current)) window.history.replaceState(null, "", hash);

    // Move focus with the view
    const heading = layers.current.querySelector<HTMLElement>("[data-ex-focus]:not([hidden] *)");
    heading?.focus({ preventScroll: true });
    if (state !== "overview" && (stage.getBoundingClientRect().top < -40 || window.matchMedia("(max-width: 899px)").matches)) site.scrollTo(stage);
    site.refresh();
  }, [space, facilities]);

  /* Deep links: /campus#library-reading-room opens that space */
  useEffect(() => {
    const fromHash = () => {
      const found = facilities.findIndex((f) => `#${f.slug}` === window.location.hash);
      if (found >= 0) {
        markSeen(found);
        setSpace(found);
      }
    };
    const frame = window.requestAnimationFrame(fromHash);
    window.addEventListener("hashchange", fromHash);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", fromHash);
    };
  }, [facilities, markSeen]);

  /* Keyboard */
  useEffect(() => {
    if (space === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (target && !root.current?.contains(target) && target !== document.body) return;
      if (e.key === "Escape") go(null);
      if (e.key === "ArrowRight") go((space + 1) % total);
      if (e.key === "ArrowLeft") go((space - 1 + total) % total);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [space, total, go]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const aerial = picture(copy.aerial, 1500);
  const shown = hover ?? space;
  const lit = shown === null ? null : areaOf(facilities[shown]);
  const onShot = state === "detail" ? space : lensIdx;
  const current = space === null ? null : facilities[space];
  const next = space === null ? null : facilities[(space + 1) % total];

  const spaceButton = (f: Facility, i: number) => (
    <button
      type="button"
      className={`explorer__item${hover === i ? " is-hot" : ""}`}
      onClick={() => go(i)}
      onMouseEnter={() => point(i)}
      onMouseLeave={() => point(null)}
      onFocus={() => point(i)}
      onBlur={() => point(null)}
      data-ex-open={i}
    >
      <span>{f.name}</span>
      <Icon name="arrow" />
    </button>
  );

  return (
    <section className="explorer surface-forest-deep" id="explorer" ref={root} aria-labelledby="explorer-title" data-state={state} data-hover={hover !== null ? "" : undefined}>
      <div className="explorer__stage" ref={stageRef}>
        <div className="explorer__scene" ref={scene} style={{ "--ratio": `${aerial.w} / ${aerial.h}` } as CSSProperties}>
          <div className="explorer__plate" ref={plate}>
            <img src={aerial.src} srcSet={aerial.srcSet} sizes="(min-width: 900px) 100vw, 140vw" alt={aerial.alt} width={aerial.w} height={aerial.h} decoding="async" />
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
            {facilities.map((f, i) =>
              f.pin ? (
                <button
                  key={f.slug}
                  ref={(el) => void (el ? pins.current.set(i, el) : pins.current.delete(i))}
                  type="button"
                  className={`explorer__pin${f.pin.x > 78 ? " explorer__pin--left" : ""}${hover === i ? " is-hot" : ""}`}
                  style={{ left: `${f.pin.x}%`, top: `${f.pin.y}%` }}
                  onClick={() => go(i)}
                  onMouseEnter={() => point(i)}
                  onMouseLeave={() => point(null)}
                  onFocus={() => point(i)}
                  onBlur={() => point(null)}
                  tabIndex={state === "overview" ? 0 : -1}
                  data-cursor="Enter"
                >
                  <span className="explorer__pin-dot" aria-hidden="true"></span>
                  <span className="explorer__pin-label">{f.name}</span>
                </button>
              ) : null,
            )}
          </div>
        </div>
        <div className="explorer__shade" aria-hidden="true"></div>

        {/* The window into a space: a lens on the overview, the whole stage inside a space */}
        <div className="explorer__portal" ref={portal} aria-hidden="true">
          <div className="explorer__frame" ref={frame}>
            {facilities.map((f, i) => (
              <div key={f.slug} className={`explorer__shot${onShot === i ? " is-on" : ""}`} data-shot={i}>
                {f.images.map((img, p) =>
                  p === 0 || seen.has(i) ? (
                    <img
                      key={img.src}
                      className={onShot === i && (state === "detail" ? photo === p : p === 0) ? "is-on" : ""}
                      src={img.src}
                      srcSet={img.srcSet}
                      sizes="100vw"
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  ) : null,
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="explorer__lens" ref={lens} aria-hidden="true">
          <span className="explorer__lens-label">
            {lensIdx !== null ? facilities[lensIdx].name : ""}
            <small>{copy.lens_hint}</small>
          </span>
        </div>
        <div className="explorer__grain" aria-hidden="true"></div>

        <div className="explorer__layers" ref={layers}>
          {/* Overview */}
          <div className="explorer__overview container" hidden={state !== "overview"}>
            <div className="explorer__intro" data-ex-in>
              <p className="eyebrow eyebrow--light">{copy.eyebrow}</p>
              <h2 id="explorer-title">
                <Inline text={copy.title} />
              </h2>
              <p>
                <Inline text={copy.lead} />
              </p>
            </div>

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
          </div>

          {/* Inside a space */}
          <div className="explorer__detail container" hidden={state !== "detail"}>
            {facilities.map((f, i) => {
              const zone = zones.find((z) => z.id === f.zone);
              return (
                <article className="explorer__space" key={f.slug} hidden={space !== i} aria-labelledby={`space-${f.slug}`}>
                  <div className="explorer__panel">
                    <p className="explorer__count" data-ex-in>
                      <span className="numeral">{pad(i + 1)}</span>
                      <span className="explorer__count-of">/ {pad(total)}</span>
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
                  {/* The photograph itself, framed at a size it holds sharply; the stage behind is its soft backdrop */}
                  <figure className="explorer__picture" data-ex-in>
                    {space === i
                      ? f.images.map((img, p) => (
                          <img key={img.src} className={photo === p ? "is-on" : ""} src={img.src} srcSet={img.srcSet} sizes="(min-width: 900px) 42vw, 1px" alt={photo === p ? img.alt : ""} decoding="async" />
                        ))
                      : null}
                  </figure>
                </article>
              );
            })}

            {current ? (
              <p className="explorer__caption" aria-hidden="true" data-ex-in>
                <span className="numeral">{pad(photo + 1)}</span>
                <span>{current.images[photo]?.alt}</span>
              </p>
            ) : null}

            <div className="explorer__controls" data-ex-in>
              <button type="button" className="btn btn--sm btn--ghost-light explorer__back" onClick={() => go(null)}>
                {copy.back_label} <Icon name="close" />
              </button>

              <ol className="explorer__tour" aria-label="Tour of the campus">
                {facilities.map((f, i) => (
                  <li key={f.slug}>
                    <button type="button" className={space === i ? "is-on" : seen.has(i) ? "is-seen" : ""} aria-current={space === i ? "step" : undefined} onClick={() => go(i)} title={f.name}>
                      <span aria-hidden="true">{pad(i + 1)}</span>
                      <span className="visually-hidden">{f.name}</span>
                    </button>
                  </li>
                ))}
              </ol>

              <div className="explorer__steps">
                <button type="button" className="lightbox__btn explorer__prev" onClick={() => space !== null && go((space - 1 + total) % total)}>
                  <span className="visually-hidden">Previous space</span>
                  <Icon name="arrow" />
                </button>
                {next ? (
                  <button type="button" className="explorer__next" onClick={() => space !== null && go((space + 1) % total)}>
                    <span className="explorer__next-img" aria-hidden="true">
                      <img src={next.images[0].src} alt="" loading="lazy" decoding="async" />
                    </span>
                    <span className="explorer__next-text">
                      <small>{copy.next_label}</small>
                      <strong>{next.name}</strong>
                    </span>
                    <Icon name="arrow" />
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
