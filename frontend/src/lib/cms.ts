import { cacheLife, cacheTag } from "next/cache";
import { facilities as localFacilities, type Facility, type Zone } from "@/data/facilities";
import { gallery as localGallery, type GalleryCategory, type GalleryItem } from "@/data/gallery";
import { admissionsStatus } from "@/data/site";
import { previewOr } from "@/lib/preview";

/**
 * Content from the Django CMS (see /backend).
 *
 * Set CMS_API_URL (e.g. http://localhost:8000/api/v1) and the collections below are
 * read from the CMS and cached for a few minutes; Django refreshes them (the "cms" cache tag)
 * after every edit, see app/api/revalidate. If it is not set or cannot be reached, the verified
 * content in src/data is used instead — the site never renders an empty section because a server
 * is down. A list the CMS returns empty is shown empty: that is what the school office chose (it
 * removed every FAQ, say), and the old wording must not come back.
 */
const CMS = (process.env.CMS_API_URL ?? "").replace(/\/+$/, "");

async function fetchOne<T>(path: string): Promise<T | null> {
  if (!CMS) return null;
  try {
    const response = await fetch(`${CMS}/${path}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(6000) });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

/** Follows DRF pagination and returns every row. Accepts a bare array too. */
async function fetchAll<T>(path: string): Promise<T[] | null> {
  type Page = { results: T[]; next: string | null };
  const first = await fetchOne<T[] | Page>(path);
  if (!first) return null;
  if (Array.isArray(first)) return first;
  const rows = [...first.results];
  let next = first.next;
  for (let guard = 0; next && guard < 20; guard += 1) {
    try {
      const response = await fetch(next, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(6000) });
      if (!response.ok) break;
      const page = (await response.json()) as Page;
      rows.push(...page.results);
      next = page.next;
    } catch {
      break;
    }
  }
  return rows;
}

/** Cached for visitors (a few minutes; Django drops the "cms" tag after every edit), fresh in an editor's preview. */
function read<T>(path: string): Promise<T | null> {
  return previewOr(() => cachedRead<T>(path, false), () => fetchOne<T>(path));
}

function readAll<T>(path: string): Promise<T[] | null> {
  return previewOr(() => cachedRead<T[]>(path, true), () => fetchAll<T>(path));
}

async function cachedRead<T>(path: string, all: boolean): Promise<T | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("cms");
  return (all ? fetchAll(path) : fetchOne(path)) as Promise<T | null>;
}

/* ---- Campus spaces ---------------------------------------------------------- */
type ApiFacility = {
  slug: string;
  name: string;
  zone: Zone;
  tagline: string;
  description: string;
  features: string[];
  note: string;
  pin_x: number | null;
  pin_y: number | null;
  images: { image: string; alt: string }[];
};

export async function getFacilities(): Promise<Facility[]> {
  const rows = await read<ApiFacility[]>("facilities/");
  if (!rows) return localFacilities;
  return rows.map((row) => {
    const local = localFacilities.find((f) => f.slug === row.slug);
    const pinned = row.pin_x !== null && row.pin_y !== null;
    return {
      slug: row.slug,
      name: row.name,
      zone: row.zone,
      // The words are the editor's, even when left empty
      tagline: row.tagline,
      description: row.description,
      features: row.features ?? [],
      // The CMS position wins; until an editor sets one, keep the position verified in the code
      pin: pinned ? { x: row.pin_x as number, y: row.pin_y as number } : (local?.pin ?? null),
      // The admin asks for at least one photograph; this is only a safety net for a space saved without one
      images: row.images.length ? row.images.map((img) => ({ src: img.image, alt: img.alt })) : (local?.images ?? localFacilities[0].images),
      // A small note under the description, edited with the space (admin → Facilities)
      note: row.note || undefined,
    };
  });
}

/* ---- Gallery ----------------------------------------------------------------- */
type ApiPhoto = { id: number; image: string; alt: string; caption: string; category: GalleryCategory };

export async function getGallery(): Promise<GalleryItem[]> {
  const rows = await read<ApiPhoto[]>("gallery/");
  if (!rows) return localGallery;
  // Uploaded photographs have no stored dimensions; the masonry sizes them as they load
  return rows.map((row) => ({ full: row.image, thumb: row.image, category: row.category, caption: row.caption, alt: row.alt, width: 800, height: 600 }));
}

/* ---- Admissions status ---------------------------------------------------------- */
type ApiSettings = { admissions_open: boolean; admissions_notice: string };

export async function getAdmissionsStatus(): Promise<{ open: boolean; notice: string }> {
  const row = await read<ApiSettings>("site-settings/");
  if (!row || !row.admissions_notice) return admissionsStatus;
  return { open: row.admissions_open, notice: row.admissions_notice };
}

/* ---- Vacancies, calendar, questions ---------------------------------------------- */
export type ApiVacancy = { id: number; title: string; section: "primary" | "secondary" | "operations"; posts: number };
export type ApiEvent = {
  id: number;
  title: string;
  start_date: string;
  end_date: string | null;
  category: "holiday" | "exam" | "ptm" | "event" | "term";
  is_key_date: boolean;
  tentative: boolean;
};
export type ApiFaq = { id: number; question: string; answer: string; page: string };

/** Each returns null when the CMS is not configured or cannot be reached: callers then use src/data. */
export async function getVacancies(): Promise<ApiVacancy[] | null> {
  return read<ApiVacancy[]>("vacancies/");
}

export async function getEvents(): Promise<ApiEvent[] | null> {
  return readAll<ApiEvent>("events/?page_size=500");
}

export async function getFaqs(page: "admissions" | "why-ib"): Promise<ApiFaq[] | null> {
  return read<ApiFaq[]>(`faqs/?page=${page}`);
}
