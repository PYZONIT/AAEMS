import type { CSSProperties, ReactNode } from "react";
import EnquiryForm from "@/components/forms/EnquiryForm";
import { getAdmissionsStatus } from "@/lib/cms";

const steps: { title: string; text: string; icon: ReactNode }[] = [
  { title: "Enquire & Visit", text: "Call or email the school office. We encourage every family to visit the campus with their child before applying.", icon: <><path d="M4 5.5h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-4 3v-3H4A1.5 1.5 0 0 1 2.5 13V7A1.5 1.5 0 0 1 4 5.5Z" /><path d="M19 9.5h.5A1.5 1.5 0 0 1 21 11v5.5a1.5 1.5 0 0 1-1.5 1.5h-.5v2.5L15.5 18H11" /></> },
  { title: "Register", text: "Complete the registration form and pay the registration fee.", icon: <><rect x="5" y="3.5" width="14" height="17" rx="1.5" /><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4" /></> },
  { title: "Entrance Examination", text: "Your child sits the entrance examination on the announced date.", icon: <><path d="M14.5 4.5 19.5 9.5 9 20H4v-5L14.5 4.5Z" /><path d="m12.5 6.5 5 5" /></> },
  { title: "Admission & Documents", text: "If a place is offered, submit the required documents and complete the fee formalities.", icon: <><path d="M12 3.5 19 6v5.5c0 4.2-2.9 7.7-7 9-4.1-1.3-7-4.8-7-9V6l7-2.5Z" /><path d="m8.8 12 2.2 2.2 4.4-4.6" /></> },
];

export default async function Admissions() {
  // If the office has opened admissions in the CMS, its notice replaces the "closed" message
  const status = await getAdmissionsStatus();
  return (
    <section className="section admissions surface-forest" id="admissions" aria-labelledby="admissions-title">
      <div className="admissions__bg" aria-hidden="true">
        <img src="/images/opt/facade-wide-1200.webp" srcSet="/images/opt/facade-wide-800.webp 800w, /images/opt/facade-wide-1200.webp 1200w, /images/opt/facade-wide-1600.webp 1600w" sizes="100vw" alt="" width="1600" height="1067" loading="lazy" decoding="async" data-parallax-img />
      </div>

      <div className="container grid-12 admissions__grid">
            <div className="admissions__info">
              <p className="eyebrow" data-reveal>Admissions</p>
              <h2 id="admissions-title" data-split>Begin Your Child's Journey <em>at AAEMS.</em></h2>

              <div className={`adm-status${status.open ? " is-open" : ""}`} data-reveal>
                <p className="adm-status__pill"><span aria-hidden="true" />{status.open ? "Admissions open" : "Admissions closed"}</p>
                <p className="adm-status__text">{status.open ? status.notice : (<><strong>Admissions are closed for now.</strong> Please keep checking our website for the next academic year. You are welcome to visit the campus and meet our teachers in the meantime.</>)}</p>
                <a className="adm-status__cta" href="#visit" data-visit>Book a campus visit <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              </div>

              <div className="adm-process" data-reveal>
                <div className="adm-process__head">
                  <h3 className="admissions__sub">How admission works</h3>
                  <p>Admission to Grades 1–10 is by entrance examination. When admissions open, the process follows four steps.</p>
                </div>
                <ol className="adm-steps">
                  {steps.map((st, i) => (
                    <li key={st.title}>
                      <span className="adm-steps__icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{st.icon}</svg>
                      </span>
                      <div>
                        <p className="adm-steps__num">Step {i + 1}</p>
                        <h4>{st.title}</h4>
                        <p>{st.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <a className="link-arrow" href="/admissions">Admissions in full <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              </div>

              <address className="adm-contact" data-reveal>
                <a href="tel:+919673967712"><span className="adm-contact__icon"><svg className="i" aria-hidden="true"><use href="#i-phone"/></svg></span><span><small>Call the school office</small>96739 67712 <em>or</em> 91256 72991</span></a>
                <a href="mailto:info@aaems.in"><span className="adm-contact__icon"><svg className="i" aria-hidden="true"><use href="#i-mail"/></svg></span><span><small>Email</small>info@aaems.in</span></a>
                <a className="adm-contact__wide" href="https://www.google.com/maps/search/?api=1&amp;query=Ali+Allana+English+Medium+School+Akkalkuwa" target="_blank" rel="noopener"><span className="adm-contact__icon"><svg className="i" aria-hidden="true"><use href="#i-pin"/></svg></span><span><small>Visit</small>Akkalkuwa, Dist. Nandurbar, Maharashtra — 425415</span></a>
              </address>
            </div>

        <div className="admissions__form" id="visit" data-reveal style={{ "--d": "150ms" } as CSSProperties}>
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
