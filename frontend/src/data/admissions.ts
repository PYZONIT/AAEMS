/**
 * Admissions content, verbatim from the official Admissions page.
 * No fee, date, deadline or eligibility rule appears here unless the school has published it.
 * (Passages that carry the IB asterisk link are composed in the page itself.)
 */

export const reasons = [
  {
    title: "Values-Integrated Education",
    text: "At AAEMS, academic rigour and moral formation are inseparable. Every programme, every lesson, and every interaction is designed to develop students who are not only capable, but principled.",
  },
  {
    title: "A Campus That Nourishes",
    text: "A green campus in Akkalkuwa — with a swimming pool, a robotics lab, a small organic farm, and open grounds that turn the whole campus into a classroom.",
  },
  {
    title: "Dedicated, Trained Educators",
    text: "Our teachers are not just qualified — they are committed. AAEMS invests in their continuing professional development and looks for educators who see teaching as a vocation, not just a profession.",
  },
] as const;

export const process = {
  intro:
    "Admission to Grades 1–10 is by entrance examination. When admissions open for the next academic year, the process will follow these four steps.",
  steps: [
    {
      title: "Enquire & Visit",
      text: "Call or email the school office. We encourage every family to visit the campus with their child before applying.",
    },
    {
      title: "Register",
      text: "Complete the registration form and pay the registration fee.",
    },
    {
      title: "Entrance Examination",
      text: "Your child sits the entrance examination on the announced date. The office will share the date and what to expect.",
    },
    {
      title: "Admission & Documents",
      text: "If a place is offered, submit the required documents and complete the fee formalities to confirm admission.",
    },
  ],
  note: "Registration and entrance examination dates for the next academic year will be announced on this page. Please keep checking here, or contact the office.",
} as const;

/** Both stages are published as "Closed for now"; the page reads the live status from data/site.ts. */
export const entryPoints = [
  { stage: "Primary", grades: "Grades 1 – 5", curriculum: "ib-pyp" },
  { stage: "Secondary", grades: "Grades 6 – 10", curriculum: "state-board" },
] as const;

export const entryIntro = "AAEMS admits students into Grades 1–10. Below is a summary of our two stages and how the curriculum is structured.";
export const entryNote = "Early years are offered separately at GM Vastanvi Islamic Montessori (GMVIM).";

/** The documents the school asks families to bring at admission — the published list, nothing added. */
export const documents = [
  "The student's birth certificate",
  "Previous report card",
  "Transfer certificate",
  "The student's Aadhaar card",
  "The parents' Aadhaar cards",
  "Address proof",
  "Four photographs",
] as const;

/** Fees are not published: the school asks families to contact the office. */
export const fees = {
  structure: "Day scholars pay tuition only; boarders pay tuition and hostel charges.",
  boarding: "Boarding is available for Grades 6–10, with separate hostels for boys and girls.",
} as const;

export const answers = {
  language:
    "English is the medium of instruction at AAEMS. Hindi and Marathi are also taught, and Urdu is offered as an optional additional language.",
  boarding:
    "AAEMS has both day scholars and boarders. Boarding is available for Std 6–10, with separate hostels for boys and girls, structured daily routines, and pastoral care. Students in Grades 1–5 attend as day scholars.",
  documents:
    "At admission, please bring: the student's birth certificate, previous report card, transfer certificate, the student's Aadhaar card, the parents' Aadhaar cards, address proof, and four photographs.",
  coed: "Yes. AAEMS is co-educational in all grades, and every student is treated with equal dignity and given equal opportunity to thrive.",
  visit: "Call or email the school office and we will arrange a time. We encourage every family to visit before applying.",
} as const;
