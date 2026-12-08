import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";

const routes: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/about", priority: 0.8 },
  { path: "/why-ib", priority: 0.8 },
  { path: "/academics", priority: 0.8 },
  { path: "/campus", priority: 0.8 },
  { path: "/campus-life", priority: 0.8 },
  { path: "/admissions", priority: 0.9 },
  { path: "/book-a-visit", priority: 0.7 },
  { path: "/calendar", priority: 0.7 },
  { path: "/careers", priority: 0.7 },
  { path: "/contact", priority: 0.7 },
  { path: "/privacy", priority: 0.3 },
];

/** When the pages last changed. Update it when a page is added or its content changes (Launch Handbook E11). */
const LAST_MODIFIED = "2026-12-08";

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(({ path, priority }) => ({
    url: `${SITE_URL}${path === "/" ? "/" : path}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: path === "/calendar" || path === "/careers" || path === "/admissions" ? "weekly" : "monthly",
    priority,
  }));
}
