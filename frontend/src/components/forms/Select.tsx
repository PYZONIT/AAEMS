"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export type SelectOption = { value: string; label: string };
export type SelectGroup = { label: string; options: SelectOption[] };

type Props = {
  id: string;
  name: string;
  /** Flat options, or groups of options (shown under a small heading) */
  options: (SelectOption | SelectGroup)[];
  defaultValue?: string;
  /** Text shown while nothing is chosen (value "") */
  placeholder?: string;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  onChange?: (value: string) => void;
};

const isGroup = (o: SelectOption | SelectGroup): o is SelectGroup => "options" in o;

/**
 * A styled dropdown that replaces the browser's own list. The chosen value travels in a
 * hidden input, so FormData and form.reset() work as with a native select.
 * Keyboard: arrows, Home/End, Enter/Space to choose, Escape to close, letters to jump.
 */
export default function Select({ id, name, options, defaultValue = "", placeholder, required, invalid, describedBy, onChange }: Props) {
  const listId = useId();
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const typed = useRef({ text: "", at: 0 });

  const flat: SelectOption[] = [
    ...(placeholder !== undefined ? [{ value: "", label: placeholder }] : []),
    ...options.flatMap((o) => (isGroup(o) ? o.options : [o])),
  ];
  const current = flat.find((o) => o.value === value);
  const optId = (i: number) => `${listId}-o${i}`;

  const choose = (i: number) => {
    const o = flat[i];
    if (!o) return;
    setValue(o.value);
    onChange?.(o.value);
    setOpen(false);
  };
  const openList = () => {
    setActive(Math.max(0, flat.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  /* Close on a click outside; return to the default when the form is reset */
  useEffect(() => {
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    const form = root.current?.closest("form");
    const reset = () => setValue(defaultValue);
    form?.addEventListener("reset", reset);
    return () => { document.removeEventListener("pointerdown", away); form?.removeEventListener("reset", reset); };
  }, [defaultValue]);

  /* Keep the highlighted option in view */
  useEffect(() => {
    if (open && active >= 0) document.getElementById(optId(active))?.scrollIntoView({ block: "nearest" });
  });

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const k = e.key;
    if (!open && (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ")) {
      e.preventDefault();
      openList();
      return;
    }
    if (!open) return;
    if (k === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(flat.length - 1, a + 1)); }
    else if (k === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (k === "Home") { e.preventDefault(); setActive(0); }
    else if (k === "End") { e.preventDefault(); setActive(flat.length - 1); }
    else if (k === "Enter" || k === " ") { e.preventDefault(); choose(active); }
    else if (k === "Escape" || k === "Tab") { if (k === "Escape") e.preventDefault(); setOpen(false); }
    else if (k.length === 1) {
      const now = e.timeStamp;
      typed.current.text = (now - typed.current.at > 700 ? "" : typed.current.text) + k.toLowerCase();
      typed.current.at = now;
      const hit = flat.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (hit >= 0) setActive(hit);
    }
  };

  let index = placeholder !== undefined ? 1 : 0;
  const renderOption = (o: SelectOption, i: number) => (
    <li
      key={`${o.value}-${i}`}
      id={optId(i)}
      role="option"
      aria-selected={o.value === value}
      className={`select__option${i === active ? " is-active" : ""}${o.value === value ? " is-chosen" : ""}${o.value === "" ? " is-placeholder" : ""}`}
      onPointerMove={() => setActive(i)}
      onPointerDown={(e) => e.preventDefault()}
      onClick={() => choose(i)}
    >
      <span>{o.label}</span>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m3.5 8.5 3 3 6-6.5" />
      </svg>
    </li>
  );

  return (
    <div className={`select${open ? " is-open" : ""}`} ref={root}>
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        id={id}
        className={`select__button${value === "" ? " is-empty" : ""}`}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? optId(active) : undefined}
        aria-required={required || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKey}
      >
        <span>{current?.label ?? placeholder ?? ""}</span>
        <svg className="select__chevron" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M1 1.5l5 5 5-5" />
        </svg>
      </button>
      <ul className="select__list" id={listId} role="listbox" ref={list} hidden={!open} tabIndex={-1}>
        {placeholder !== undefined && renderOption(flat[0], 0)}
        {options.map((o, g) =>
          isGroup(o) ? (
            <li key={`g${g}`} role="presentation" className="select__group">
              <span className="select__group-label" id={`${listId}-g${g}`}>{o.label}</span>
              <ul role="group" aria-labelledby={`${listId}-g${g}`}>
                {o.options.map((opt) => renderOption(opt, index++))}
              </ul>
            </li>
          ) : (
            renderOption(o, index++)
          ),
        )}
      </ul>
    </div>
  );
}
