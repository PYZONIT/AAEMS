"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Grades 1 to 10 as one continuous pathway: the primary stage (IB PYP, candidate) and the
 * secondary stage (Maharashtra State Board). The bar fills in and the grade marks appear
 * once, when it scrolls into view.
 */
export default function GradePath() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("is-in"); return; }
    el.classList.add("will-animate");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="gpath" ref={ref}>
      <p className="visually-hidden">
        Grades 1 to 5, ages 6 to 10: Primary Years, IB PYP, Candidate School. Grades 6 to 10, ages 11 to 16: Secondary Years, Maharashtra State Board.
      </p>
      <div className="gpath__labels" aria-hidden="true">
        <p className="gpath__label gpath__label--primary">
          <strong>Primary Years</strong>
          <span>IB PYP · Candidate School*</span>
        </p>
        <p className="gpath__label gpath__label--secondary">
          <strong>Secondary Years</strong>
          <span>Maharashtra State Board</span>
        </p>
      </div>
      <div className="gpath__track" aria-hidden="true">
        <span className="gpath__seg gpath__seg--primary" />
        <span className="gpath__seg gpath__seg--secondary" />
        <ol className="gpath__grades">
          {Array.from({ length: 10 }, (_, i) => (
            <li key={i} style={{ "--i": i } as CSSProperties} className={i < 5 ? "is-primary" : "is-secondary"}>
              <span>{i + 1}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="gpath__foot" aria-hidden="true">
        <span>Grade 1 · Age 6</span>
        <span className="gpath__join">One school, from first grade to the Std 10 board examination</span>
        <span>Std 10 · Age 16</span>
      </div>
    </div>
  );
}
