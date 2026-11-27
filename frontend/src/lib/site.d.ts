import type Lenis from "lenis";

/** Shared state set up by initSite(), for React components. */
export const site: {
  ready: boolean;
  /** False when the visitor prefers reduced motion. */
  motion: boolean;
  lenis: Lenis | null;
  /** Counted lock: call with true to stop page scrolling, false to release. */
  lockScroll: (lock: boolean) => void;
  /** Smooth-scrolls to an element, allowing for the fixed header. */
  scrollTo: (target: Element) => void;
  /** Re-measures scroll-driven animations after a layout change. */
  refresh: () => void;
};

export function initSite(): void;
