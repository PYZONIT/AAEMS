import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import type { ImageKey } from "@/data/images";

/** Only the photographs large enough to fill a screen are used here. */
const chapters: { image: ImageKey; position: string; title: string; line: string; href: string; link: string }[] = [
  { image: "library-reading-room", position: "50% 30%", title: "The Library", line: "A place for quiet reading and independent study — and for building the habit of reading for its own sake.", href: "/campus#library-reading-room", link: "Step inside" },
  { image: "values-caring", position: "50% 40%", title: "The Classroom", line: "Smart classrooms where teachers and students can explore ideas together.", href: "/campus#smart-classrooms", link: "Step inside" },
  { image: "hero-1", position: "40% 50%", title: "The Grounds", line: "Open grounds that turn the whole campus into a classroom.", href: "/campus#sports-grounds", link: "Step outside" },
  { image: "hero-entrance", position: "50% 45%", title: "The Entrance", line: "The best way to understand AAEMS is to walk through its gates, meet its people, and feel the energy of its campus.", href: "/book-a-visit", link: "Book a visit" },
];

/**
 * Full-screen chapters: one photograph at a time with a large title, each wiping over
 * the last as the visitor scrolls (lib/site.js, sectionEffects.chapters). Without motion
 * the chapters simply follow one another down the page.
 */
export default function Chapters() {
  return (
    <section className="chapters" data-chapters aria-label="Step inside the campus">
      <div className="chapters__stage">
        {chapters.map((chapter, i) => (
          <article className="chapter" key={chapter.title} data-chapter>
            <div className="chapter__media">
              <Photo name={chapter.image} position={chapter.position} sizes="100vw" />
            </div>
            <div className="chapter__text container">
              <p className="chapter__count">
                <span className="numeral">{String(i + 1).padStart(2, "0")}</span> / {String(chapters.length).padStart(2, "0")}
                <span className="chapter__kicker">Step inside</span>
              </p>
              <h2 className="chapter__title">{chapter.title}</h2>
              <p className="chapter__line">{chapter.line}</p>
              <a className="link-arrow" href={chapter.href}>
                {chapter.link} <Icon name="arrow" />
              </a>
            </div>
          </article>
        ))}
        <div className="chapters__bar" aria-hidden="true">
          <span data-chapters-bar></span>
        </div>
      </div>
    </section>
  );
}
