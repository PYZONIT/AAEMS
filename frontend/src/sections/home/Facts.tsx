import { FactsBand } from "@/components/Blocks";
import { getSite } from "@/lib/content";

/** The "at a glance" strip under the hero (edited under Website pages → Site-wide details → Facts strip) */
export default async function FactsStrip() {
  return <FactsBand items={(await getSite()).facts.items} />;
}
