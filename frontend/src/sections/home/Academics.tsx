import type { CSSProperties, ReactNode } from "react";
import GradePath from "@/sections/home/GradePath";

type Stage = {
  key: "primary" | "secondary";
  num: string;
  grades: string;
  ages: string;
  title: string;
  badge: ReactNode;
  photo: { src: string; alt: string; w: number; h: number; position?: string };
  text: ReactNode;
  listTitle: string;
  list: string[];
  href: string;
  cta: string;
};

const ast = <a className="ast-link" href="#ib-status" aria-label="See IB candidacy statement">*</a>;

const stages: Stage[] = [
  {
    key: "primary",
    num: "01",
    grades: "Grades 1–5",
    ages: "Ages 6–10",
    title: "Primary Years",
    badge: <>IB PYP Candidate School{ast}</>,
    photo: { src: "/images/opt/boy-reading-book-600.webp", alt: "A primary student reading aloud from a picture book", w: 600, h: 400, position: "62% 40%" },
    text: (
      <>
        AAEMS is a Candidate School{ast} for the IB Primary Years Programme. During candidacy, our primary classrooms are working with its inquiry-based, transdisciplinary framework only on a trial basis, as a candidate school — the programme is not offered under authorized status.
      </>
    ),
    listTitle: "How children learn",
    list: ["Inquiry-based learning", "Conceptual understanding", "Transdisciplinary learning", "Student agency", "Critical thinking"],
    href: "/academics#primary",
    cta: "Explore the Primary Years",
  },
  {
    key: "secondary",
    num: "02",
    grades: "Grades 6–10",
    ages: "Ages 11–16",
    title: "Secondary Years",
    badge: <>Maharashtra State Board</>,
    photo: { src: "/images/opt/group-study-600.webp", alt: "Secondary students studying together in a circle", w: 600, h: 400 },
    text: <>A strong academic foundation leading to the Std 10 board examination — taught with the same attention to understanding, character, and responsibility.</>,
    listTitle: "What the years build",
    list: ["Strong academic foundations", "Subject knowledge", "Board examination preparation", "Personal development"],
    href: "/academics#secondary",
    cta: "Explore the Secondary Years",
  },
];

export default function Academics() {
  return (
    <section className="section academics surface-ivory-2" id="academics" aria-labelledby="academics-title">
      <div className="container">
        <header className="sec-head sec-head--split">
          <p className="eyebrow" data-reveal>Academic Programmes</p>
          <h2 id="academics-title" data-split>Two Stages, <em>One School.</em></h2>
          <p className="lead" data-reveal style={{ "--d": "150ms" } as CSSProperties}>
            A child can join AAEMS in Grade 1 and stay through Std 10 — learning through inquiry in the primary years, and preparing for the Maharashtra State Board examinations in the secondary years.
          </p>
        </header>

        <GradePath />

        <p className="ac-swipe" aria-hidden="true">Swipe to see both stages <svg className="i"><use href="#i-arrow" /></svg></p>
        <div className="ac-stages">
          {stages.map((s, i) => (
            <article key={s.key} className={`ac-stage ac-stage--${s.key}`} data-reveal style={{ "--d": `${i * 150}ms` } as CSSProperties} aria-labelledby={`ac-${s.key}-title`}>
              <div className="ac-stage__media">
                <img src={s.photo.src} alt={s.photo.alt} width={s.photo.w} height={s.photo.h} loading="lazy" decoding="async" style={s.photo.position ? { objectPosition: s.photo.position } : undefined} />
                <span className="ac-stage__num" aria-hidden="true">{s.num}</span>
              </div>
              <div className="ac-stage__body">
                <p className="ac-stage__meta">
                  <span>{s.grades}</span>
                  <span aria-hidden="true">·</span>
                  <span>{s.ages}</span>
                </p>
                <h3 className="ac-stage__title" id={`ac-${s.key}-title`}>{s.title}</h3>
                <p className="ac-stage__badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {s.key === "primary" ? (
                      <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5.5 5.5" /></>
                    ) : (
                      <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" /><path d="M12 6.5v13" /></>
                    )}
                  </svg>
                  {s.badge}
                </p>
                <p className="ac-stage__text">{s.text}</p>
                <p className="ac-stage__list-title">{s.listTitle}</p>
                <ul className="ac-stage__list">
                  {s.list.map((item) => <li key={item}>{item}</li>)}
                </ul>
                <a className="link-arrow ac-stage__cta" href={s.href}>
                  {s.cta} <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg>
                </a>
              </div>
            </article>
          ))}
        </div>

        <aside className="ac-boarding" data-reveal aria-labelledby="boarding-title">
          <span className="ac-boarding__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 10.5 12 4l8.5 6.5" /><path d="M5.5 9v10.5h13V9" /><path d="M10 19.5v-5h4v5" />
            </svg>
          </span>
          <div className="ac-boarding__head">
            <p className="ac-boarding__meta">Std 6–10 <span aria-hidden="true">·</span> Boys &amp; Girls</p>
            <h3 id="boarding-title">Boarding</h3>
          </div>
          <p className="ac-boarding__text">Separate hostels for boys and girls, with structured routines and pastoral care — for families who live beyond daily travelling distance.</p>
          <div className="ac-boarding__links">
            <a className="link-arrow" href="/campus-life#boarding">Boarding &amp; Hostel <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a>
            <a className="link-arrow" href="/admissions#fees">Fees &amp; Boarding <svg className="i" aria-hidden="true"><use href="#i-arrow" /></svg></a>
          </div>
        </aside>

        <p className="academics__note" data-reveal>
          * Ali Allana English Medium School is a Candidate School for the Primary Years Programme and is pursuing authorization as an IB World School. Candidate status gives no guarantee that authorization will be granted. <a className="text-link" href="#ib-status">Read the full IB candidacy statement</a>.
        </p>
      </div>
    </section>
  );
}
