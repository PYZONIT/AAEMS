import type { CSSProperties } from "react";

export default function Values() {
  return (
    <>
        <section className="section values surface-sage" id="values" aria-labelledby="values-title">
          <svg className="values__ornament" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true" data-rotate><rect x="13" y="13" width="38" height="38"/><rect x="13" y="13" width="38" height="38" transform="rotate(45 32 32)"/><circle cx="32" cy="32" r="9"/><circle cx="32" cy="32" r="26.800"/></svg>
          <div className="container grid-12 values__grid">
            <div className="values__intro">
              <p className="eyebrow" data-reveal>Values &amp; Character</p>
              <h2 id="values-title" data-split>An Education <em>Grounded in Purpose.</em></h2>
              <p className="lead" data-reveal style={{ "--d": "120ms" } as CSSProperties}>At AAEMS, values are not a subject — they are the foundation on which all knowledge is built.</p>
              <p data-reveal style={{ "--d": "180ms" } as CSSProperties}>We weave ethical thinking, personal responsibility, and a sense of higher purpose into every dimension of school life. We want every student to leave with an inner compass — the judgment to navigate a complex world with wisdom, humility, and integrity.</p>
            </div>

            <ul className="values__list">
              <li className="value" data-reveal>
                <svg className="value__art draw" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="32" cy="32" r="25" pathLength="1"/>
                  <path d="M32 13l6 19-6 19-6-19z" pathLength="1"/>
                  <circle cx="32" cy="32" r="2.2" pathLength="1"/>
                  <path d="M32 4v5M32 55v5M4 32h5M55 32h5" pathLength="1"/>
                </svg>
                <span className="value__num numeral" aria-hidden="true">i.</span>
                <h3>Moral Integrity</h3>
                <p>Embedding honesty, fairness, and ethical reasoning across all areas of school life.</p>
              </li>
              <li className="value" data-reveal style={{ "--d": "120ms" } as CSSProperties}>
                <svg className="value__art draw" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8 50V24c8-3 17-2 24 3 7-5 16-6 24-3v26c-8-3-17-2-24 3-7-5-16-6-24-3z" pathLength="1"/>
                  <path d="M32 27v26" pathLength="1"/>
                  <path d="M32 5l2.300 5.200 5.200 2.300-5.200 2.300L32 20l-2.300-5.200-5.200-2.300 5.200-2.300z" pathLength="1"/>
                </svg>
                <span className="value__num numeral" aria-hidden="true">ii.</span>
                <h3>Wisdom &amp; Reflection</h3>
                <p>Encouraging students to pause, think deeply, and act with intention and conscience.</p>
              </li>
              <li className="value" data-reveal style={{ "--d": "80ms" } as CSSProperties}>
                <svg className="value__art draw" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="32" cy="32" r="25" pathLength="1"/>
                  <ellipse cx="32" cy="32" rx="10.500" ry="25" pathLength="1"/>
                  <path d="M7 32h50M11 19h42M11 45h42" pathLength="1"/>
                </svg>
                <span className="value__num numeral" aria-hidden="true">iii.</span>
                <h3>Global Responsibility</h3>
                <p>Developing students who see themselves as stewards of their communities and the world.</p>
              </li>
              <li className="value" data-reveal style={{ "--d": "200ms" } as CSSProperties}>
                <svg className="value__art draw" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M32 44V22" pathLength="1"/>
                  <path d="M32 30c-7 0-11-4-11-11 7 0 11 4 11 11z" pathLength="1"/>
                  <path d="M32 24c0-6 3.500-9.500 9.500-9.500 0 6-3.500 9.500-9.500 9.500z" pathLength="1"/>
                  <path d="M6 40c5 12 14 18 26 18s21-6 26-18" pathLength="1"/>
                  <path d="M15 40c4 6 10 9 17 9s13-3 17-9" pathLength="1"/>
                </svg>
                <span className="value__num numeral" aria-hidden="true">iv.</span>
                <h3>Compassionate Action</h3>
                <p>Inspiring students to serve with empathy, generosity, and genuine care for others.</p>
              </li>
            </ul>
          </div>
        </section>
    </>
  );
}
