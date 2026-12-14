"use client";

import { useState } from "react";
import type { Vacancy, VacancySection } from "@/data/careers";

type Group = { id: VacancySection; heading: string; short: string; roles: Vacancy[] };

/** Open roles as cards, filterable by section. The button words come from the page (CMS). */
export default function RoleBoard({ groups, allLabel, applyLabel, postWords }: { groups: Group[]; allLabel: string; applyLabel: string; postWords: [string, string] }) {
  const [filter, setFilter] = useState<VacancySection | "all">("all");
  const shown = groups.filter((g) => filter === "all" || g.id === filter);
  const posts = (gs: Group[]) => gs.reduce((sum, g) => sum + g.roles.reduce((s, r) => s + r.posts, 0), 0);

  return (
    <div className="cr-board">
      <div className="cr-board__filters" role="group" aria-label="Filter roles by section">
        <button type="button" className={filter === "all" ? "is-on" : ""} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          {allLabel} <span>{posts(groups)}</span>
        </button>
        {groups.map((g) => (
          <button key={g.id} type="button" className={filter === g.id ? "is-on" : ""} aria-pressed={filter === g.id} onClick={() => setFilter(g.id)}>
            {g.short} <span>{posts([g])}</span>
          </button>
        ))}
      </div>

      {shown.map((g) => (
        <section key={g.id} className={`cr-board__group cr-board__group--${g.id}`} aria-label={g.heading}>
          <h3 className="cr-board__heading">{g.heading}</h3>
          <ul className="cr-board__grid">
            {g.roles.map((r) => (
              <li key={`${g.id}-${r.title}`} className="cr-role">
                <span className="cr-role__section">{g.short}</span>
                <h4>{r.title}</h4>
                <p className="cr-role__posts">
                  <strong>{r.posts}</strong> {r.posts === 1 ? postWords[0] : postWords[1]}
                </p>
                <a className="cr-role__apply" href="#apply">
                  {applyLabel}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6" /></svg>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
