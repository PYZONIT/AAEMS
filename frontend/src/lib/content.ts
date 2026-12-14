import { cacheLife, cacheTag } from "next/cache";
import type { Metadata } from "next";
import defaults from "@/content/defaults.json";
import type { PageContent, PageSlug, SiteContent } from "@/content/types";
import type { ImageValue } from "@/data/images";
import { toContact, type Contact } from "@/lib/contact";
import { pageMeta, shareImage } from "@/lib/meta";
import { previewOr } from "@/lib/preview";

export type { PageContent, PageSlug } from "@/content/types";
export type { Contact } from "@/lib/contact";

/**
 * The words and photographs of each page, as edited in the CMS (admin → Website pages).
 *
 * Read with CMS_API_URL and cached; Django refreshes the cache the moment an editor publishes (app/api/revalidate).
 * In Draft Mode (an editor's preview, app/api/preview) the unpublished draft is read instead, outside the cache
 * (see lib/preview.ts).
 * If the CMS is not configured or cannot be reached, the page shows the defaults the website launched with
 * (src/content/defaults.json, written by `manage.py export_content`), so it is never empty.
 */
const CMS = (process.env.CMS_API_URL ?? "").replace(/\/+$/, "");
const SECRET = process.env.CMS_SHARED_SECRET ?? "";

const fallback = defaults as unknown as PageContent;

export function getPage<S extends PageSlug>(slug: S): Promise<PageContent[S]> {
  return previewOr(() => publishedPage(slug), () => loadPage(slug, true));
}

/** The published page, cached until Django drops its tag on publish (or for an hour). */
async function publishedPage<S extends PageSlug>(slug: S): Promise<PageContent[S]> {
  "use cache";
  cacheLife("hours");
  cacheTag("pages", `page:${slug}`);
  return loadPage(slug, false);
}

async function loadPage<S extends PageSlug>(slug: S, draft: boolean): Promise<PageContent[S]> {
  const base = fallback[slug];
  if (!CMS) return base;
  try {
    const response = await fetch(`${CMS}/pages/${slug}/${draft ? "?draft=1" : ""}`, {
      headers: { Accept: "application/json", ...(draft && SECRET ? { "X-CMS-Secret": SECRET } : {}) },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return base;
    const data = (await response.json()) as Partial<PageContent[S]>;
    // Section by section over the defaults, so a section added since the CMS was last deployed still renders
    const merged = { ...base } as Record<string, unknown>;
    for (const [key, value] of Object.entries(data)) {
      if (value && typeof value === "object" && key in merged) merged[key] = { ...(merged[key] as object), ...value };
    }
    return merged as PageContent[S];
  } catch {
    return base;
  }
}

export function getSite(): Promise<SiteContent> {
  return getPage("site");
}

/** Search title and description for a page, from its "Search engines & sharing" section. */
export async function contentMeta(slug: Exclude<PageSlug, "site" | "home">, path: string, extra: Partial<Metadata> = {}): Promise<Metadata> {
  const page = (await getPage(slug)) as { seo?: { title: string; description: string; image?: ImageValue } };
  return pageMeta(path, page.seo?.title ?? "", page.seo?.description ?? "", extra, shareImage(slug, page.seo?.image));
}

export async function getContact(): Promise<Contact> {
  return toContact((await getSite()).contact);
}
