import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

/**
 * Django calls this after an editor publishes a page or changes a calendar item, vacancy, photograph…
 * (backend/cms/revalidate.py), so visitors see the change at once instead of when the cache runs out.
 */
const SECRET = process.env.CMS_SHARED_SECRET ?? "";
const ALLOWED = /^(cms|pages|page:[a-z0-9-]+)$/;

function fromCms(request: Request) {
  const sent = Buffer.from(request.headers.get("x-cms-secret") ?? "");
  const secret = Buffer.from(SECRET);
  return SECRET !== "" && sent.length === secret.length && timingSafeEqual(sent, secret);
}

export async function POST(request: Request) {
  if (!fromCms(request)) return Response.json({ ok: false }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { tags?: unknown };
  const tags = Array.isArray(body.tags) ? body.tags.filter((t): t is string => typeof t === "string" && ALLOWED.test(t)) : [];
  // Expire at once: the next visitor gets the new content, not a stale copy
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ ok: true, tags });
}
