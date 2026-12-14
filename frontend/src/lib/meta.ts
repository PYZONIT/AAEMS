import type { Metadata } from "next";
import { images, type ImageValue } from "@/data/images";
import { school } from "@/data/site";

/** The sharing image, 1200 x 630, made from the entrance-path photograph (Launch Handbook E9). */
export const ogImage = { url: "/images/og-image.jpg", width: 1200, height: 630, alt: "The flag-lined path to the main entrance of Ali Allana English Medium School" };

type OgImage = { url: string; width: number; height: number; alt: string };

/**
 * The page's own sharing picture, when an editor chose one (Search engines & sharing): the CMS cuts it to a
 * 1200 × 630 JPEG (backend /pages/<slug>/share.jpg). Otherwise, or without the CMS, the standard picture.
 */
export function shareImage(slug: string, image?: ImageValue): OgImage {
  const api = process.env.NEXT_PUBLIC_API_URL;
  const id = image?.upload !== undefined && image?.upload !== null ? `u${image.upload}` : image?.asset;
  if (!api || !id) return ogImage;
  const version = encodeURIComponent(`${id}-${image?.position ?? ""}`);
  const alt = image?.alt || (image?.asset && image.asset in images ? images[image.asset as keyof typeof images].alt : "") || ogImage.alt;
  return { url: `${api.replace(/\/$/, "")}/pages/${slug}/share.jpg?v=${version}`, width: 1200, height: 630, alt };
}

/**
 * Metadata for an inner page (Launch Handbook E7–E9): the title "Page name — AAEMS, Akkalkuwa",
 * a description of 140–155 characters, and every sharing tag. A page's openGraph replaces the
 * layout's whole object in Next.js, so each page gets the full set here.
 */
export function pageMeta(path: string, name: string, description: string, extra: Partial<Metadata> = {}, image: OgImage = ogImage): Metadata {
  const title = `${name} — AAEMS, Akkalkuwa`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: school.name, locale: "en_IN", url: path, title, description, images: [image] },
    ...extra,
  };
}
