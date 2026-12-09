import type { CSSProperties, ReactNode } from "react";

/* Topic labels: each activity is grouped by the area of learning it belongs to */
type Topic = "sport" | "stem" | "life" | "literacy" | "wellbeing" | "tech";
const topics: Record<Topic, { label: string; icon: ReactNode }> = {
  sport: { label: "Sport", icon: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="0.8" /></> },
  stem: { label: "STEM", icon: <><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6 6l1.8 1.8M16.2 16.2 18 18M6 18l1.8-1.8M16.2 7.8 18 6" /></> },
  life: { label: "Life skills", icon: <><path d="M12 20v-8" /><path d="M12 12c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7Z" /><path d="M12 14c0-4 2.2-6.5 6.5-6.5 0 4-2.2 6.5-6.5 6.5Z" /></> },
  literacy: { label: "Literacy", icon: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" /><path d="M12 6.5v13" /></> },
  wellbeing: { label: "Wellbeing", icon: <path d="M3 12h4l2-4 3 8 2-4h7" /> },
  tech: { label: "Technology", icon: <><rect x="3" y="4.5" width="18" height="12" rx="1.5" /><path d="M9 20h6M12 16.5V20" /></> },
};

type Activity = {
  title: string;
  tag: string;
  topic: Topic;
  text: string;
  img: { src: string; alt: string; w: number; h: number; position?: string };
  wide?: boolean;
};

const activities: Activity[] = [
  { title: "Archery", tag: "Focus & Discipline", topic: "sport", text: "Precision, patience, and focus — archery classes are a new addition on our open grounds this year.", img: { src: "/images/opt/archery-600.webp", alt: "Students seated on the field watching an archer draw a bow towards a target", w: 600, h: 400 } },
  { title: "Swimming", tag: "In the Pool", topic: "sport", text: "Lessons in the school's own swimming pool, on campus.", img: { src: "/images/opt/swimming-crop-600.webp", alt: "Students learning to swim in the school pool", w: 600, h: 308, position: "30% 50%" }, wide: true },
  { title: "Boxing", tag: "Strength & Discipline", topic: "sport", text: "The boxing club — strength through discipline, and a new addition this year.", img: { src: "/images/opt/boxing-600.webp", alt: "A coach holding pads for a young boxer in headgear", w: 600, h: 400 } },
  { title: "Robotics", tag: "STEM & Innovation", topic: "stem", text: "In our robotics lab, students design, build, and test — learning to think like engineers by making things that work.", img: { src: "/images/opt/activity-robotics-800.webp", alt: "Students assembling a wheeled robot from a kit", w: 800, h: 600 } },
  { title: "Organic Farming", tag: "Hands-On Learning", topic: "life", text: "On our small organic farm, students sow, tend, and harvest — and come to understand where food comes from.", img: { src: "/images/opt/farming-600.webp", alt: "Students preparing soil beds on the school farm", w: 600, h: 400 }, wide: true },
  { title: "Reading & Literacy", tag: "Love of Books", topic: "literacy", text: "A library and reading room for quiet reading and independent study — and for building the habit of reading for its own sake.", img: { src: "/images/opt/library-reading-room-800.webp", alt: "Students choosing books from the shelves of the library and reading room", w: 1600, h: 1189 } },
  { title: "Physical Training", tag: "Fitness & Movement", topic: "wellbeing", text: "Regular physical training on open grounds — part of how we look after the wellbeing of every student.", img: { src: "/images/opt/pt-formation-800.webp", alt: "Students exercising in formation on the school field", w: 800, h: 450 }, wide: true },
  { title: "Smart Classrooms", tag: "Technology in Teaching", topic: "tech", text: "Our primary classrooms are equipped with a projector and computer, so that teachers and students can explore ideas together.", img: { src: "/images/opt/learning-station-800.webp", alt: "Students at a learning station beside the interactive screen showing a Grade 4 unit of inquiry", w: 800, h: 601 } },
];

const total = String(activities.length).padStart(2, "0");

export default function CampusLife() {
  return (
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
            {activities.map((a, i) => {
              const t = topics[a.topic];
              return (
                <article key={a.title} className={`hcard hcard--${a.topic}${a.wide ? " hcard--wide" : ""}`}>
                  <div className="hcard__media">
                    <img src={a.img.src} alt={a.img.alt} width={a.img.w} height={a.img.h} loading="lazy" decoding="async" style={a.img.position ? { objectPosition: a.img.position } : undefined} />
                    <span className="hcard__num" aria-hidden="true">{String(i + 1).padStart(2, "0")} / {total}</span>
                  </div>
                  <div className="hcard__body">
                    <p className="hcard__topic">
                      <span className="hcard__topic-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{t.icon}</svg>
                      </span>
                      {t.label}
                      <span className="hcard__tag">{a.tag}</span>
                    </p>
                    <h3>{a.title}</h3>
                    <p className="hcard__text">{a.text}</p>
                  </div>
                </article>
              );
            })}
            <div className="hcard hcard--end">
              <p>We choose our activities deliberately — not as entertainment, but as education. Each one builds something essential in the student.</p>
              <a className="btn btn--gold" href="/campus" data-magnetic>Explore the campus <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a>
              <a className="link-arrow" href="/campus-life#activities">All activities <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a>
            </div>
          </div>
          <p className="hscroll__hint" aria-hidden="true">Swipe to explore <svg className="i"><use href="#i-arrow" /></svg></p>
          <div className="hscroll__foot" aria-hidden="true">
            <span className="hscroll__count"><strong data-hscroll-count>01</strong> / {total}</span>
            <div className="hscroll__bar"><span data-hscroll-bar></span></div>
            <span className="hscroll__label">Keep scrolling to explore</span>
          </div>
        </div>
      </div>
    </section>
  );
}
