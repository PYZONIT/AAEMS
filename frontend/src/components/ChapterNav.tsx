"use client";

import { useEffect, useState } from "react";

/**
 * A slim bar of the page's chapters that sticks under the header and marks the one
 * being read. Links are ordinary #anchors (the site script scrolls to them smoothly).
 */
export default function ChapterNav({ items, label }: { items: { id: string; label: string }[]; label: string }) {
  const [current, setCurrent] = useState(items[0]?.id);

  useEffect(() => {
    const sections = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const pick = () => {
      const line = window.innerHeight * 0.35;
      let id = sections[0]?.id;
      for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.id;
      setCurrent(id);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    return () => window.removeEventListener("scroll", pick);
  }, [items]);

  /* On narrow screens the list scrolls sideways: keep the current chapter in view */
  useEffect(() => {
    const link = document.querySelector<HTMLElement>(".chapters-nav a.is-current");
    const list = link?.closest("ol");
    if (!link || !list) return;
    const target = link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [current]);

  return (
    <nav className="chapters-nav" aria-label={label}>
      <div className="container chapters-nav__inner">
        <span className="chapters-nav__label">{label}</span>
        <ol>
          {items.map((item, i) => (
            <li key={item.id}>
              <a href={`#${item.id}`} className={item.id === current ? "is-current" : ""} aria-current={item.id === current ? "true" : undefined}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
