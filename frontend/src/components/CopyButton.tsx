"use client";

import { useState } from "react";

/** Copies a phone number or email address, and says so for a moment. */
export default function CopyButton({ value, label, copyText = "Copy", copiedText = "Copied" }: { value: string; label: string; copyText?: string; copiedText?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      window.setTimeout(() => setDone(false), 1800);
    } catch {
      /* clipboard unavailable: the value is visible to copy by hand */
    }
  };
  return (
    <button type="button" className={`copy-btn${done ? " is-done" : ""}`} onClick={copy} aria-label={done ? `${label} copied` : `Copy ${label}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {done ? <path d="m5 12.5 4.5 4.5L19 7.5" /> : <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" /></>}
      </svg>
      <span aria-live="polite">{done ? copiedText : copyText}</span>
    </button>
  );
}
