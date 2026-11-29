"use client";

import { useEffect } from "react";
import { initSite } from "@/lib/site";

/**
 * Starts navigation, gallery and motion behaviour once the page has hydrated.
 * Rendered as the last element of every page (not in the layout): React hydrates the
 * layout before the page, and the motion script must not touch page markup before then.
 */
export default function SiteScripts() {
  useEffect(() => {
    initSite();
  }, []);
  return null;
}
