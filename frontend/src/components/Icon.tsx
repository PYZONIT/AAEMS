export type IconName = "arrow" | "chevron" | "close" | "phone" | "mail" | "pin" | "plus" | "calendar";

/** An icon from the sprite in SiteChrome. Decorative by default. */
export default function Icon({ name, className = "i" }: { name: IconName; className?: string }) {
  return (
    <svg className={className} aria-hidden="true">
      <use href={`#i-${name}`} />
    </svg>
  );
}

/**
 * The school's mark for decoration: a young sapling growing from an open book —
 * learning that grows, drawn from the tree-and-book emblem in the AAEMS logo.
 * With `ring`, a fine circle frames it.
 */
export function GrowthMark({ className, ring = false }: { className?: string; ring?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {/* open book */}
      <path d="M10 44c7-3.5 15-3.5 22 0 7-3.5 15-3.5 22 0" />
      <path d="M10 44v4c7-3.5 15-3.5 22 0 7-3.5 15-3.5 22 0v-4" />
      <path d="M32 44v4" />
      {/* stem and leaves */}
      <path d="M32 44V21" />
      <path d="M32 37c-6.5 0-11-4-12-10.5 6.5 0 11 4 12 10.5Z" />
      <path d="M32 30c.8-6.6 5.4-10.8 12-11-.8 6.6-5.4 10.8-12 11Z" />
      <path d="M32 21c-2.4-2.2-2.8-5.4-1-8.5 2.6 1.6 3.4 4.8 1 8.5Z" />
      {ring ? <circle cx="32" cy="32" r="29" /> : null}
    </svg>
  );
}
