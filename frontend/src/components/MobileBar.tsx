"use client";

import { useEffect, useState } from "react";
import { useContact } from "@/components/SiteProvider";

/**
 * Phones only: a bar at the foot of the screen with what parents most want: call the office,
 * book a visit, WhatsApp the office (Launch Handbook D14), send an email. It appears once the visitor has scrolled
 * past the first screen, and steps aside over forms and the footer, where it would only cover things.
 */
export default function MobileBar({ labels }: { labels: { call: string; visit: string; whatsapp: string; email: string } }) {
  const contact = useContact();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const check = () => {
      // On the home page, wait until the opening scene (with its own buttons) has scrolled away
      const hero = document.querySelector<HTMLElement>(".cinema");
      const past = hero ? hero.getBoundingClientRect().bottom < 80 : window.scrollY > window.innerHeight * 0.9;
      const line = window.innerHeight - 80;
      const inTheWay = [...document.querySelectorAll<HTMLElement>("form, .site-footer")].some((el) => {
        const r = el.getBoundingClientRect();
        return r.top < line && r.bottom > 80;
      });
      setShow(past && !inTheWay);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  return (
    <nav className={`mbar${show ? " is-shown" : ""}`} aria-label="Quick actions" aria-hidden={!show} inert={!show}>
      <a href={contact.phones[0].href} className="mbar__item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z" /></svg>
        {labels.call}
      </a>
      <a href="/book-a-visit" className="mbar__item mbar__item--main">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="1.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="m9 15 2 2 4-4" /></svg>
        {labels.visit}
      </a>
      <a href={contact.whatsapp.href} className="mbar__item" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z" /></svg>
        {labels.whatsapp}
      </a>
      <a href={`mailto:${contact.email}`} className="mbar__item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="1.5" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" /></svg>
        {labels.email}
      </a>
    </nav>
  );
}
