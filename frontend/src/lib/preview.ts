import { draftMode } from "next/headers";

/**
 * Reads content through its cached loader for visitors, and straight from the CMS for an editor's preview.
 *
 * In Draft Mode (app/api/preview) Next.js re-runs every "use cache" function but does not keep the result,
 * so the final pass of its two-pass render finds nothing and logs "Unexpected cache miss after cache warming
 * phase during prerendering" for each one. The page was still right, but the server log filled with errors on
 * every preview. A preview skips the cached loaders instead; visitors are served from the cache as before.
 */
export async function previewOr<T>(cached: () => Promise<T>, fresh: () => Promise<T>): Promise<T> {
  return (await draftMode()).isEnabled ? fresh() : cached();
}
