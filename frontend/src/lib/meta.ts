import type { Metadata } from "next";
import { school } from "@/data/site";

/** The sharing image, 1200 x 630, made from the entrance-path photograph (Launch Handbook E9). */
export const ogImage = { url: "/images/og-image.jpg", width: 1200, height: 630, alt: "The flag-lined path to the main entrance of Ali Allana English Medium School" };

/**
 * Metadata for an inner page (Launch Handbook E7–E9): the title "Page name — AAEMS, Akkalkuwa",
 * a description of 140–155 characters, and every sharing tag. A page's openGraph replaces the
 * layout's whole object in Next.js, so each page gets the full set here.
 */
export function pageMeta(path: string, name: string, description: string, extra: Partial<Metadata> = {}): Metadata {
  const title = `${name} — AAEMS, Akkalkuwa`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: school.name, locale: "en_IN", url: path, title, description, images: [ogImage] },
    ...extra,
  };
}
