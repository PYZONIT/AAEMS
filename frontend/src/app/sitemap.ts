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
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(({ path, priority }) => ({
    url: `${SITE_URL}${path === "/" ? "/" : path}`,
    changeFrequency: path === "/calendar" || path === "/careers" || path === "/admissions" ? "weekly" : "monthly",
    priority,
  }));
}
