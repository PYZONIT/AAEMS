/**
 * Verified school facts, taken from the official site (aaems.in).
 * Nothing here is invented: if a fact is not published by the school, it is not in this file.
 */

export const SITE_URL = "https://www.aaems.in";

export const school = {
  name: "Ali Allana English Medium School",
  short: "AAEMS",
  place: "Akkalkuwa",
  trust: "Jamia Islamia Ishaatul Uloom, Akkalkuwa",
  motto: "Rooted in Faith · Driven by Excellence · Committed to Justice",
  pillars: "Knowledge · Character · Service",
  blurb:
    "A school of Jamia Islamia Ishaatul Uloom, Akkalkuwa — committed to developing young people of strong values, deep knowledge, and principled character.",
} as const;

export const contact = {
  phones: [
    { label: "96739 67712", href: "tel:+919673967712" },
    { label: "91256 72991", href: "tel:+919125672991" },
  ],
  /** Click-to-chat with the school office number (Launch Handbook D14) */
  whatsapp: { label: "WhatsApp", href: "https://wa.me/919673967712" },
  officeHours: "Office hours: weekdays 10:00 am to 5:00 pm; Fridays 9:00 am to 12:30 pm.",
  email: "info@aaems.in",
  /** Job applications and every email link on Careers (Launch Handbook A7) */
  careersEmail: "careers@aaems.in",
  addressLines: ["Akkalkuwa, Dist. Nandurbar", "Maharashtra — 425415, India"],
  addressShort: "Akkalkuwa, Dist. Nandurbar, Maharashtra — 425415",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Ali+Allana+English+Medium+School+Akkalkuwa",
  /** Keyless Google Maps embed of the same search the official site links to. */
  mapsEmbed: "https://www.google.com/maps?q=Ali+Allana+English+Medium+School+Akkalkuwa&output=embed",
} as const;

/** The IB candidacy statement, verbatim. Shown in the footer of every page. */
export const ibStatement = {
  body: "Ali Allana English Medium School is a Candidate School* for the Primary Years Programme. This school is pursuing authorization as an IB World School. These are schools that share a common philosophy—a commitment to high quality, challenging, international education that Ali Allana English Medium School believes is important for our students.",
  footnote:
    "*Only schools authorized by the IB Organization can offer any of its four academic programmes: the Primary Years Programme (PYP), the Middle Years Programme (MYP), the Diploma Programme, or the Career-related Programme (CP). Candidate status gives no guarantee that authorization will be granted. For further information about the IB and its programmes, visit",
  url: "https://www.ibo.org",
} as const;

/** Admissions status as published. The CMS can override this (see lib/cms.ts). */
export const admissionsStatus = {
  open: false,
  notice:
    "Admissions are closed for now. Please keep checking this page for details of admissions for the next academic year.",
} as const;

export type NavChild = { title: string; desc: string; href: string };
export type NavItem = { label: string; href: string; id: string; children?: NavChild[] };

export const nav: NavItem[] = [
  {
    label: "About AAEMS",
    href: "/about",
    id: "about",
    children: [
      { title: "Our Story", desc: "A school of Jamia Islamia Ishaatul Uloom", href: "/about" },
      { title: "Vision & Mission", desc: "What we believe and promise", href: "/about#vision" },
      { title: "How We Lead", desc: "Three commitments to our students", href: "/about#leadership" },
    ],
  },
  {
    label: "Why the IB?",
    href: "/why-ib",
    id: "why-ib",
  },
  {
    label: "Academics",
    href: "/academics",
    id: "academics",
    children: [
      { title: "Academics Overview", desc: "Two stages, one school", href: "/academics" },
      { title: "Primary Years", desc: "Grades 1–5 · IB PYP Candidate School*", href: "/academics#primary" },
      { title: "Secondary Years", desc: "Grades 6–10 · Maharashtra State Board", href: "/academics#secondary" },
      { title: "School Calendar", desc: "Term dates, examinations and events", href: "/calendar" },
    ],
  },
  {
    label: "Campus",
    href: "/campus",
    id: "campus",
    children: [
      { title: "Explore the Campus", desc: "Walk through our spaces, one by one", href: "/campus" },
      { title: "Campus Life", desc: "Archery, robotics, swimming, farming", href: "/campus-life" },
      { title: "Boarding & Hostel", desc: "Std 6–10 · Boys & girls", href: "/campus-life#boarding" },
      { title: "Gallery", desc: "Life at AAEMS in photographs", href: "/campus-life#gallery" },
    ],
  },
  {
    label: "Admissions",
    href: "/admissions",
    id: "admissions",
    children: [
      { title: "Admissions", desc: "Process, entry points and FAQs", href: "/admissions" },
      { title: "Fees & Boarding", desc: "Day scholars and boarders", href: "/admissions#fees" },
      { title: "Book a Campus Visit", desc: "See the school for yourself", href: "/book-a-visit" },
    ],
  },
  { label: "Careers", href: "/careers", id: "careers" },
  { label: "Contact", href: "/contact", id: "contact" },
];

export const footerNav = [
  {
    title: "Quick Links",
    links: [
      { label: "About AAEMS", href: "/about" },
      { label: "Why the IB?", href: "/why-ib" },
      { label: "Explore the Campus", href: "/campus" },
      { label: "Campus Life", href: "/campus-life" },
      { label: "Careers", href: "/careers" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
  {
    title: "Academics",
    links: [
      { label: "Academics Overview", href: "/academics" },
      { label: "Primary Years (Grades 1–5)", href: "/academics#primary" },
      { label: "Secondary Years (Grades 6–10)", href: "/academics#secondary" },
      { label: "School Calendar", href: "/calendar" },
    ],
  },
  {
    title: "Admissions",
    links: [
      { label: "Admissions", href: "/admissions" },
      { label: "Fees & Boarding", href: "/admissions#fees" },
      { label: "Boarding & Hostel", href: "/campus-life#boarding" },
      { label: "Book a Campus Visit", href: "/book-a-visit" },
    ],
  },
] as const;

export const grades = {
  primary: ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5"],
  secondary: ["Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10"],
} as const;
