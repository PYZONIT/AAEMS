import { draftMode } from "next/headers";

/** "Leave preview" on the preview bar: back to the published website, on the same page. */
export async function POST(request: Request) {
  (await draftMode()).disable();
  const form = await request.formData().catch(() => null);
  const back = String(form?.get("path") ?? "/");
  const path = back.startsWith("/") && !back.startsWith("//") ? back : "/";
  return new Response(null, { status: 303, headers: { Location: path } });
}
