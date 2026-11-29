/**
 * Form delivery.
 *
 * When NEXT_PUBLIC_API_URL points at the Django backend (e.g. https://cms.aaems.in/api/v1),
 * forms are saved there and the office is notified. When it is not set — or the backend
 * cannot be reached — forms fall back to opening the visitor's own email app, addressed to
 * the school office, so an enquiry is never silently lost.
 */
export const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
export const hasApi = API_BASE !== "";

export type SubmitResult =
  | { ok: true }
  | { ok: false; kind: "invalid"; errors: Record<string, string> }
  | { ok: false; kind: "throttled" }
  | { ok: false; kind: "unavailable" };

export async function submit(path: string, body: Record<string, string> | FormData): Promise<SubmitResult> {
  if (!hasApi) return { ok: false, kind: "unavailable" };
  try {
    const isForm = body instanceof FormData;
    const response = await fetch(`${API_BASE}/${path.replace(/^\/+|\/+$/g, "")}/`, {
      method: "POST",
      headers: isForm ? { Accept: "application/json" } : { Accept: "application/json", "Content-Type": "application/json" },
      body: isForm ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
    if (response.ok) return { ok: true };
    if (response.status === 429) return { ok: false, kind: "throttled" };
    if (response.status === 400) {
      const data: unknown = await response.json().catch(() => null);
      const errors: Record<string, string> = {};
      if (data && typeof data === "object") {
        for (const [key, value] of Object.entries(data)) {
          errors[key] = Array.isArray(value) ? value.map(String).join(" ") : String(value);
        }
      }
      return { ok: false, kind: "invalid", errors };
    }
    return { ok: false, kind: "unavailable" };
  } catch {
    return { ok: false, kind: "unavailable" };
  }
}

/** Builds a mailto: link to the school office from labelled rows and an optional message. */
export function mailto(email: string, subject: string, rows: [string, string][], message = "") {
  const lines = rows.filter(([, value]) => value.trim()).map(([label, value]) => `${label}: ${value.trim()}`);
  if (message.trim()) lines.push("", message.trim());
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
/** The same rule the backend applies: digits, spaces and + ( ) - . only, 6 to 30 characters. */
export const isPhone = (value: string) => /^[0-9+()\-. ]{6,30}$/.test(value.trim());

/** Today's date as YYYY-MM-DD in the visitor's own time zone. */
export function todayISO() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}
