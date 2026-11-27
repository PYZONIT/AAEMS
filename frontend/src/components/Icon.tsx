export type IconName = "arrow" | "chevron" | "close" | "phone" | "mail" | "pin" | "khatam" | "plus" | "calendar";

/** An icon from the sprite in SiteChrome. Decorative by default. */
export default function Icon({ name, className = "i" }: { name: IconName; className?: string }) {
  return (
    <svg className={className} aria-hidden="true">
      <use href={`#i-${name}`} />
    </svg>
  );
}

/** The eight-point star (khatam), the site's recurring mark, as an outline drawing. */
export function Khatam({ className, ring = false }: { className?: string; ring?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <rect x="13" y="13" width="38" height="38" />
      <rect x="13" y="13" width="38" height="38" transform="rotate(45 32 32)" />
      <circle cx="32" cy="32" r="9" />
      {ring ? <circle cx="32" cy="32" r="26.8" /> : null}
    </svg>
  );
}
