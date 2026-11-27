import type { CSSProperties } from "react";

export default function CampusLife() {
  return (
    <>
        <section className="section campus surface-forest-deep" id="campus-life" aria-labelledby="campus-title">
          <div className="campus__pin" data-hscroll>
            <div className="container">
              <header className="sec-head sec-head--split">
                <p className="eyebrow" data-reveal>Campus Life</p>
                <h2 id="campus-title" data-split>Learning Beyond <em>the Classroom.</em></h2>
                <p className="lead" data-reveal style={{ "--d": "150ms" } as CSSProperties}>From archery to robotics, swimming to farming — student life at AAEMS stretches beyond the walls of the classroom.</p>
              </header>
            </div>

            <div className="hscroll">
              <span className="hscroll__ghost" aria-hidden="true" data-hscroll-ghost>Beyond the classroom</span>
              <div className="hscroll__track" data-hscroll-track tabIndex={0} role="group" aria-label="Activities at AAEMS">
                <article className="hcard">
                  <div className="hcard__media frame"><img src="/images/opt/archery-600.webp" alt="Students seated on the field watching an archer draw a bow towards a target" width="600" height="400" loading="lazy" decoding="async" /><span className="hcard__num numeral" aria-hidden="true">01</span></div>
                  <div className="hcard__body"><p className="hcard__tag">Focus &amp; Discipline</p><h3>Archery</h3><p>Precision, patience, and focus — archery classes are a new addition on our open grounds this year.</p></div>
                </article>
                <article className="hcard hcard--wide">
                  <div className="hcard__media frame"><img src="/images/opt/swimming-crop-600.webp" alt="Students learning to swim in the school pool" width="600" height="308" loading="lazy" decoding="async" style={{ objectPosition: "30% 50%" } as CSSProperties} /><span className="hcard__num numeral" aria-hidden="true">02</span></div>
                  <div className="hcard__body"><p className="hcard__tag">In the Pool</p><h3>Swimming</h3><p>Lessons in the school's own swimming pool, on campus.</p></div>
                </article>
                <article className="hcard">
                  <div className="hcard__media frame"><img src="/images/opt/boxing-600.webp" alt="A coach holding pads for a young boxer in headgear" width="600" height="400" loading="lazy" decoding="async" /><span className="hcard__num numeral" aria-hidden="true">03</span></div>
                  <div className="hcard__body"><p className="hcard__tag">Strength &amp; Discipline</p><h3>Boxing</h3><p>The boxing club — strength through discipline, and a new addition this year.</p></div>
                </article>
                <article className="hcard">
                  <div className="hcard__media frame"><img src="/images/opt/activity-robotics-800.webp" alt="Students assembling a wheeled robot from a kit" width="800" height="600" loading="lazy" decoding="async" /><span className="hcard__num numeral" aria-hidden="true">04</span></div>
                  <div className="hcard__body"><p className="hcard__tag">STEM &amp; Innovation</p><h3>Robotics</h3><p>In our robotics lab, students design, build, and test — learning to think like engineers by making things that work.</p></div>
                </article>
                <article className="hcard hcard--wide">
                  <div className="hcard__media frame"><img src="/images/opt/farming-600.webp" alt="Students preparing soil beds on the school farm" width="600" height="400" loading="lazy" decoding="async" /><span className="hcard__num numeral" aria-hidden="true">05</span></div>
                  <div className="hcard__body"><p className="hcard__tag">Hands-On Learning</p><h3>Organic Farming</h3><p>On our small organic farm, students sow, tend, and harvest — and come to understand where food comes from.</p></div>
                </article>
                <article className="hcard">
                  <div className="hcard__media frame"><img src="/images/opt/library-reading-room-800.webp" alt="Students choosing books from the shelves of the library and reading room" width="1600" height="1189" loading="lazy" decoding="async" /><span className="hcard__num numeral" aria-hidden="true">06</span></div>
                  <div className="hcard__body"><p className="hcard__tag">Love of Books</p><h3>Reading &amp; Literacy</h3><p>A library and reading room for quiet reading and independent study — and for building the habit of reading for its own sake.</p></div>
                </article>
                <article className="hcard hcard--wide">
                  <div className="hcard__media frame"><img src="/images/opt/physical-training-600.webp" alt="Students stretching during physical training on the school grounds" width="600" height="400" loading="lazy" decoding="async" style={{ objectPosition: "50% 70%" } as CSSProperties} /><span className="hcard__num numeral" aria-hidden="true">07</span></div>
                  <div className="hcard__body"><p className="hcard__tag">Fitness &amp; Movement</p><h3>Physical Training</h3><p>Regular physical training on open grounds — part of how we look after the wellbeing of every student.</p></div>
                </article>
                <article className="hcard">
                  <div className="hcard__media frame"><img src="/images/opt/classroom-3-500.webp" alt="An AAEMS classroom with an interactive display" width="500" height="325" loading="lazy" decoding="async" /><span className="hcard__num numeral" aria-hidden="true">08</span></div>
                  <div className="hcard__body"><p className="hcard__tag">Technology in Teaching</p><h3>Smart Classrooms</h3><p>Our primary classrooms are equipped with a projector and computer, so that teachers and students can explore ideas together.</p></div>
                </article>
                <div className="hcard hcard--end">
                  <p>We choose our activities deliberately — not as entertainment, but as education. Each one builds something essential in the student.</p>
                  <a className="btn btn--gold" href="/campus" data-magnetic>Explore the campus <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
                  <a className="link-arrow" href="/campus-life#activities">All activities <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
                </div>
              </div>
              <p className="hscroll__hint" aria-hidden="true">Swipe to explore <svg className="i"><use href="#i-arrow"/></svg></p>
              <div className="hscroll__bar" aria-hidden="true"><span data-hscroll-bar></span></div>
            </div>
          </div>
        </section>
    </>
  );
}
