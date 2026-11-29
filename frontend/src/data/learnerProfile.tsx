import type { ReactNode } from "react";

/** Line drawings (24×24, stroked) for each attribute */
export const glyphs: Record<string, ReactNode> = {
  Inquirers: <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5.5 5.5" /><path d="M10.5 7.5a3 3 0 0 1 3 3" /></>,
  Knowledgeable: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" /><path d="M12 6.5v13" /></>,
  Thinkers: <><path d="M9 17.5h6M10 20.5h4" /><path d="M12 3.5a6 6 0 0 0-3.6 10.8c.4.3.6.8.6 1.3v1.9h6v-1.9c0-.5.2-1 .6-1.3A6 6 0 0 0 12 3.5Z" /></>,
  Communicators: <><path d="M4 5.5h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-4 3v-3H4A1.5 1.5 0 0 1 2.5 13V7A1.5 1.5 0 0 1 4 5.5Z" /><path d="M19 9.5h.5A1.5 1.5 0 0 1 21 11v5.5a1.5 1.5 0 0 1-1.5 1.5h-.5v2.5L15.5 18H11" /></>,
  Principled: <><path d="M12 3.5v17M7.5 20.5h9M5 6.5h14" /><path d="m5 6.5-2.5 6a2.5 2.5 0 0 0 5 0Z" /><path d="m19 6.5-2.5 6a2.5 2.5 0 0 0 5 0Z" /></>,
  "Open-minded": <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.3 2.3 3.5 5.2 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.2-3.5-8.5S9.7 5.8 12 3.5Z" /></>,
  Caring: <path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10Z" />,
  "Risk-takers": <><path d="m2.5 19.5 6.5-10 4 6 2.5-3.5 6 7.5Z" /><path d="M13 15.5V4.5" /><path d="M13 4.5h5l-1.5 2 1.5 2h-5" /></>,
  Balanced: <><ellipse cx="12" cy="18.5" rx="7" ry="2" /><ellipse cx="12" cy="13" rx="5" ry="1.8" /><ellipse cx="12" cy="8" rx="3.2" ry="1.5" /><path d="M12 6.5v-3" /></>,
  Reflective: <><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 4.5v4h-4" /><path d="M12 8.5V12l2.5 1.5" /></>,
};

/** The ten IB learner profile attributes, in the IB's own order, each with a plain-language line. */
export const attributes: [string, string][] = [
  ["Inquirers", "Curious about the world, asking questions and finding things out."],
  ["Knowledgeable", "Exploring ideas that matter, locally and across the world."],
  ["Thinkers", "Thinking critically and creatively to solve problems."],
  ["Communicators", "Expressing ideas confidently, in more than one way and language."],
  ["Principled", "Acting with honesty, fairness and respect for others."],
  ["Open-minded", "Valuing their own culture while learning from others."],
  ["Caring", "Showing kindness and making a difference to others."],
  ["Risk-takers", "Facing new challenges with courage and resilience."],
  ["Balanced", "Caring for mind, body and well-being alike."],
  ["Reflective", "Looking back on their learning to grow and improve."],
];

