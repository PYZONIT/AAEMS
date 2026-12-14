import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

/**
 * An editor's "Preview" in the admin lands here (admin → /api/preview?token=…). The token is signed by Django
 * and expires after an hour; Django checks it and says which page it opens. Draft Mode then shows that editor
 * the unpublished draft of every page (lib/content.ts) until they leave the preview. Other visitors are unaffected.
 */
const CMS = (process.env.CMS_API_URL ?? "").replace(/\/+$/, "");
const SECRET = process.env.CMS_SHARED_SECRET ?? "";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!CMS || !SECRET || !token) return new Response("Previews are not set up on this website.", { status: 404 });
  let path: string | null = null;
  try {
    const response = await fetch(`${CMS}/preview/verify/?token=${encodeURIComponent(token)}`, {
      headers: { Accept: "application/json", "X-CMS-Secret": SECRET },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (response.ok) path = ((await response.json()) as { path?: string }).path ?? null;
    else if (response.status === 400) return new Response("This preview link has expired. Press Preview in the admin again.", { status: 401 });
  } catch {
    return new Response("The CMS could not be reached. Try again in a moment.", { status: 503 });
  }
  // Only a path on this site, never an address elsewhere
  if (!path || !path.startsWith("/") || path.startsWith("//")) return new Response("Unknown page.", { status: 400 });
  (await draftMode()).enable();
  redirect(path);
}
