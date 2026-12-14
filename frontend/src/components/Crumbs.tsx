import { getPage } from "@/lib/content";

/** The small "Home / page name" line above an inner page's headline. "Home" is edited under Website pages →
 *  Menu & footer links → Breadcrumb trail; the page name with each page, in its opening banner. */
export default async function Crumbs({ current, intro = true }: { current: string; intro?: boolean }) {
  const { crumbs } = await getPage("menu");
  return (
    <nav className="crumbs" aria-label="Breadcrumb" data-intro={intro ? "" : undefined}>
      <a href="/">{crumbs.home}</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{current}</span>
    </nav>
  );
}
