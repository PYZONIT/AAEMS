import type { ReactNode } from "react";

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

/** Props that mark a control invalid and link it to its error message. */
export function controlProps(id: string, error?: string) {
  return { id, "aria-describedby": `${id}-err`, "aria-invalid": error ? true : undefined } as const;
}
