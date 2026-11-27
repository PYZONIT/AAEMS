import type { CSSProperties } from "react";

export default function Academics() {
  return (
    <>
        <section className="section academics surface-ivory-2" id="academics" aria-labelledby="academics-title">
          <div className="container">
            <header className="sec-head sec-head--split">
              <p className="eyebrow" data-reveal>Academic Programmes</p>
              <h2 id="academics-title" data-split>Two Stages, <em>One School.</em></h2>
              <p className="lead" data-reveal style={{ "--d": "150ms" } as CSSProperties}>A child can join AAEMS in Grade 1 and stay through Std 10 — learning through inquiry in the primary years, and preparing for the Maharashtra State Board examinations in the secondary years.</p>
            </header>

            <ul className="tally" aria-label="Two stages, one school" data-reveal>
              <li><strong data-count="10">10</strong><span>grades</span></li>
              <li><strong data-count="2">2</strong><span>stages</span></li>
              <li><strong data-count="1">1</strong><span>school</span></li>
            </ul>

            <div className="stages">
                        <article className="stage stage--primary" data-reveal>
                <header className="stage__head">
                  <p className="stage__kicker"><span className="numeral">I</span> Grades 1–5 <span aria-hidden="true">·</span> Ages 6–10</p>
                  <h3 className="stage__title">Primary <em>Years</em></h3>
                  <p className="stage__badge">IB PYP Candidate School<a className="ast-link" href="#ib-status" aria-label="See IB candidacy statement">*</a></p>
                </header>
                <div className="stage__body">
                  <div className="stage__media frame">
                    <img src="/images/opt/boy-reading-book-600.webp" alt="A primary student reading aloud from a picture book" width="600" height="400" loading="lazy" decoding="async" style={{ objectPosition: "62% 40%" } as CSSProperties} />
                  </div>
                  <div className="stage__detail">
                    <p>AAEMS is a Candidate School* for the IB Primary Years Programme. During candidacy, our primary classrooms are working with its inquiry-based, transdisciplinary framework only on a trial basis, as a candidate school — the programme is not offered under authorized status.</p>
                    <ul className="stage__list">
                      <li>Inquiry-based learning</li>
                      <li>Conceptual understanding</li>
                      <li>Transdisciplinary learning</li>
                      <li>Student agency</li>
                      <li>Critical thinking</li>
                    </ul>
                  </div>
                </div>
                <a className="link-arrow stage__cta" href="/academics#primary">Explore the Primary Years <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              </article>

                        <article className="stage stage--secondary surface-forest" data-reveal style={{ "--d": "150ms" } as CSSProperties}>
                <header className="stage__head">
                  <p className="stage__kicker"><span className="numeral">II</span> Grades 6–10 <span aria-hidden="true">·</span> Ages 11–16</p>
                  <h3 className="stage__title">Secondary <em>Years</em></h3>
                  <p className="stage__badge">Maharashtra State Board</p>
                </header>
                <div className="stage__body">
                  <div className="stage__media frame">
                    <img src="/images/opt/group-study-600.webp" alt="Secondary students studying together in a circle" width="600" height="400" loading="lazy" decoding="async" />
                  </div>
                  <div className="stage__detail">
                    <p>A strong academic foundation leading to the Std 10 board examination — taught with the same attention to understanding, character, and responsibility.</p>
                    <ul className="stage__list">
                      <li>Strong academic foundations</li>
                      <li>Subject knowledge</li>
                      <li>Board examination preparation</li>
                      <li>Personal development</li>
                    </ul>
                  </div>
                </div>
                <a className="link-arrow stage__cta" href="/academics#secondary">Explore the Secondary Years <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              </article>
            </div>

                    <aside className="boarding-strip" data-reveal aria-labelledby="boarding-title">
              <div>
                <p className="eyebrow eyebrow--plain">Std 6–10 <span aria-hidden="true">·</span> Boys &amp; Girls</p>
                <h3 id="boarding-title">Boarding</h3>
              </div>
              <p>Separate hostels for boys and girls, with structured routines and pastoral care — for families who live beyond daily travelling distance.</p>
              <div className="boarding-strip__links">
                <a className="link-arrow" href="/campus-life#boarding">Boarding &amp; Hostel <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
                <a className="link-arrow" href="/admissions#fees">Fees &amp; Boarding <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              </div>
            </aside>

            <p className="academics__note" data-reveal>* Ali Allana English Medium School is a Candidate School for the Primary Years Programme and is pursuing authorization as an IB World School. Candidate status gives no guarantee that authorization will be granted. <a className="text-link" href="#ib-status">Read the full IB candidacy statement</a>.</p>
          </div>
        </section>
    </>
  );
}
