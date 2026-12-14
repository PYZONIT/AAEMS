import { Children, Fragment, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import type { Contact } from "@/lib/contact";
import { inline } from "../Text";

type Props = {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  hidden?: boolean;
  /** The control. It must carry id={id} and aria-describedby={`${id}-err`}. */
  children: ReactNode;
};

/** A labelled form field with an announced error slot. */
export default function Field({ id, label, required, error, hint, className = "", hidden, children }: Props) {
  return (
    <div className={`field ${error ? "has-error" : ""} ${className}`.trim()} hidden={hidden}>
      <label htmlFor={id}>
        {label}{" "}
        {required ? (
          <span className="req" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {hint && !error ? <p className="field__hint">{hint}</p> : null}
      <p className="field__error" id={`${id}-err`} aria-live="polite">
        {error ?? ""}
      </p>
    </div>
  );
}

/** A field kept off-screen that people never see; automated senders tend to fill it in. */
export function Honeypot() {
  return (
    <div className="visually-hidden" aria-hidden="true">
      <label>
        Leave this field empty
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

/**
 * A message edited in the CMS (admin → Website pages → Forms), drawn with its markup as one <p> per paragraph.
 * Each {name} in the text is replaced by tokens[name]: a link to the office phone, the email address, a file name.
 * Tokens are swapped in after the markup is read, so one can sit inside **bold**, and nothing in a token's
 * value (a file name, say) is ever read as markup.
 */
export function Message({ text, tokens }: { text: string; tokens: Record<string, ReactNode> }) {
  const names = Object.keys(tokens);
  const marker = (i: number) => String.fromCharCode(0xe000 + i);
  const marked = names.reduce((t, name, i) => t.split(`{${name}}`).join(marker(i)), text ?? "");
  const split = new RegExp(`([${marker(0)}-${marker(Math.max(names.length - 1, 0))}])`);

  const fill = (node: ReactNode, key: string): ReactNode => {
    if (typeof node === "string") {
      if (!names.length || !split.test(node)) return node;
      return node.split(split).map((part, i) => {
        const at = part.length === 1 ? part.charCodeAt(0) - 0xe000 : -1;
        return <Fragment key={`${key}-${i}`}>{at >= 0 && at < names.length ? tokens[names[at]] : part}</Fragment>;
      });
    }
    if (isValidElement(node)) {
      const element = node as ReactElement<{ children?: ReactNode }>;
      if (element.props.children === undefined) return element;
      return cloneElement(element, undefined, Children.toArray(element.props.children).map((child, i) => fill(child, `${key}-${i}`)));
    }
    return node;
  };

  const paragraphs = marked.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <>
      {paragraphs.map((paragraph, i) => (
        <p key={i}>
          {paragraph.split("\n").map((line, j) => (
            <Fragment key={j}>
              {j > 0 ? <br /> : null}
              {inline(line, `${i}-${j}-`).map((node, k) => fill(node, `${i}-${j}-${k}`))}
            </Fragment>
          ))}
        </p>
      ))}
    </>
  );
}

/** {phone} and {email} as the underlined links the forms' messages use. */
export function contactTokens(contact: Contact, email = contact.email, emailHref = `mailto:${email}`): Record<string, ReactNode> {
  const phone = contact.phones[0];
  return {
    phone: phone ? (
      <a className="text-link" href={phone.href}>
        {phone.label}
      </a>
    ) : null,
    email: (
      <a className="text-link" href={emailHref}>
        {email}
      </a>
    ),
  };
}

/** A CMS line with each {name} replaced by plain words, for text drawn without markup. */
export function fillText(text: string, values: Record<string, string>) {
  return Object.entries(values).reduce((t, [name, value]) => t.split(`{${name}}`).join(value), text ?? "");
}

/** Props that mark a control invalid and link it to its error message. */
export function controlProps(id: string, error?: string) {
  return { id, "aria-describedby": `${id}-err`, "aria-invalid": error ? true : undefined } as const;
}
