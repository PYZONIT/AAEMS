import type { SiteContent } from "@/content/types";

/* The school's contact details (admin → Website pages → Site-wide details), in the shape components use.
   No server-only imports here: client components (forms, the phone bar) use it through SiteProvider. */
export type Contact = {
  phones: { label: string; href: string }[];
  whatsapp: { label: string; href: string };
  officeHours: string;
  email: string;
  careersEmail: string;
  addressLines: string[];
  addressShort: string;
  mapsUrl: string;
  mapsEmbed: string;
};

/** "96739 67712" → "+919673967712": a 10-digit number is taken to be Indian. */
function e164(phone: string) {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  const bare = digits.replace(/^0+/, "");
  return bare.length === 10 ? `+91${bare}` : bare.startsWith("91") && bare.length === 12 ? `+${bare}` : digits;
}

const DEFAULT_MAP_QUERY = "Ali Allana English Medium School Akkalkuwa";

/** What the Google Maps link searches for (its query= or q= part, or the place name in a /maps/place/ link). */
export function mapsQuery(url: string): string {
  try {
    const u = new URL(url);
    const q = u.searchParams.get("query") || u.searchParams.get("q");
    if (q) return q;
    const place = u.pathname.match(/\/maps\/place\/([^/]+)/);
    if (place) return decodeURIComponent(place[1]).replace(/\+/g, " ");
  } catch {
    /* not a full address: fall back to the school's name */
  }
  return DEFAULT_MAP_QUERY;
}

/** The site-wide contact details in the shape the components use. */
export function toContact(c: SiteContent["contact"]): Contact {
  const phones = [c.phone_1, c.phone_2].filter((p) => p.trim()).map((p) => ({ label: p, href: `tel:${e164(p)}` }));
  const whatsapp = c.whatsapp.trim() || c.phone_1;
  const addressLines = [c.address_1, c.address_2].filter((l) => l.trim());
  return {
    phones,
    whatsapp: { label: "WhatsApp", href: `https://wa.me/${e164(whatsapp).replace("+", "")}` },
    officeHours: c.office_hours,
    email: c.email,
    careersEmail: c.careers_email || c.email,
    addressLines,
    addressShort: addressLines.join(", ").replace(/, India$/, ""),
    mapsUrl: c.maps_url,
    // The keyless embed shows the same search as the Google Maps link (Site-wide details)
    mapsEmbed: `https://www.google.com/maps?q=${encodeURIComponent(mapsQuery(c.maps_url))}&output=embed`,
  };
}

