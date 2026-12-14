import { Fragment, type ReactNode } from "react";

/**
 * Text edited in the CMS, drawn with its small markup (see backend/cms/pages/fields.py):
 *   *words*  gold italic accent     **words**  bold     [label](/path)  link     [*]  IB candidacy asterisk
 * Built as React elements, never as HTML, so nothing an editor types can inject markup or script.
 */

/** The asterisk that links "Candidate School*" to the IB statement in the footer. */
export function Ast() {
  return (
    <a className="ast-link" href="#ib-status" aria-label="See IB candidacy statement">
      *
    </a>
  );
}

const TOKEN = /(\[\*\])|\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+?)\*\*|\*(?!\s)([^*\n]+?)\*/g;
const SAFE_HREF = /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/;

/** linkClass: a class for links typed in the text, e.g. "text-link" for the underlined style in running text. */
export function inline(text: string, keyPrefix = "", linkClass?: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    const key = `${keyPrefix}${n++}`;
    if (m[1]) out.push(<Ast key={key} />);
    else if (m[2] !== undefined) {
      const href = m[3];
      if (!SAFE_HREF.test(href)) out.push(m[2]);
      else if (/^https?:\/\//.test(href)) out.push(<a key={key} className={linkClass} href={href} target="_blank" rel="noopener">{inline(m[2], `${key}-`, linkClass)}</a>);
      else out.push(<a key={key} className={linkClass} href={href}>{inline(m[2], `${key}-`, linkClass)}</a>);
    } else if (m[4] !== undefined) out.push(<strong key={key}>{inline(m[4], `${key}-`, linkClass)}</strong>);
    else if (m[5] !== undefined) out.push(<em key={key}>{inline(m[5], `${key}-`, linkClass)}</em>);
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** One line of CMS text (a headline, a label, a sentence). Line breaks become <br>. */
export function Inline({ text, linkClass }: { text: string; linkClass?: string }) {
  const lines = (text ?? "").split("\n");
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 ? <br /> : null}
          {inline(line, `${i}-`, linkClass)}
        </Fragment>
      ))}
    </>
  );
}

/** Paragraphs of CMS text: an empty line starts a new <p>. Extra props go on every paragraph. */
export function Paragraphs({ text, className, linkClass, ...rest }: { text: string; className?: string; linkClass?: string } & Record<string, unknown>) {
  const paras = (text ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <>
      {paras.map((p, i) => (
        <p key={i} className={className} {...rest}>
          <Inline text={p} linkClass={linkClass} />
        </p>
      ))}
    </>
  );
}

/** The text without its markup: for alt text, aria-labels and metadata. */
export function plainText(text: string) {
  return (text ?? "").replace(/\[\*\]/g, "*").replace(/\[([^\]\n]+)\]\([^)\s]+\)/g, "$1").replace(/\*\*?([^*\n]+?)\*\*?/g, "$1");
}

/** A string from the CMS is drawn with its markup; anything else (JSX) as it is. */
export function rich(value: ReactNode): ReactNode {
  return typeof value === "string" ? <Inline text={value} /> : value;
}
