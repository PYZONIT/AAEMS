/**
 * Vacancies as published on the official Careers page. Nothing here is invented:
 * a role is listed only if the school has advertised it. When the CMS is connected
 * these rows come from it instead.
 */
export type VacancySection = "primary" | "secondary" | "operations";
export type Vacancy = { title: string; section: VacancySection; posts: number };

/** The academic year the listed roles are for. */
export const recruitingYear = "2026–27";

export const vacancies: Vacancy[] = [
  { title: "PYP homeroom teacher", section: "primary", posts: 5 },
  { title: "PSPE teacher (personal, social and physical education)", section: "primary", posts: 1 },
  { title: "Arts teacher", section: "primary", posts: 1 },
  { title: "Teacher librarian (Primary)", section: "primary", posts: 1 },
  { title: "Head of Department, English", section: "secondary", posts: 1 },
  { title: "English teacher", section: "secondary", posts: 1 },
  { title: "Humanities teacher", section: "secondary", posts: 1 },
  { title: "Mathematics teacher and Head of Department", section: "secondary", posts: 1 },
  { title: "Computer Science teacher", section: "secondary", posts: 1 },
  { title: "Teacher librarian (Secondary)", section: "secondary", posts: 1 },
  { title: "IT administrator (servers, network, security)", section: "operations", posts: 1 },
  { title: "HR officer", section: "operations", posts: 1 },
  { title: "Accountant", section: "operations", posts: 1 },
];

/** Table groups, in the order the school lists them. `short` is the value shown in the Section column. */
export const vacancySections: { id: VacancySection; heading: string; short: string }[] = [
  { id: "primary", heading: "Primary Years (Grades 1–5)", short: "Primary" },
  { id: "secondary", heading: "Secondary (Grades 6–10)", short: "Secondary" },
  { id: "operations", heading: "Operations", short: "Operations" },
];

/** Résumé upload limits, mirroring the backend's validation. */
export const resumeRules = {
  extensions: [".pdf", ".doc", ".docx"],
  maxBytes: 5 * 1024 * 1024,
} as const;
