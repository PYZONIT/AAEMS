import type { CSSProperties } from "react";
import EnquiryForm from "@/components/forms/EnquiryForm";
import { getAdmissionsStatus } from "@/lib/cms";

export default async function Admissions() {
  // If the office has opened admissions in the CMS, its notice replaces the "closed" message
  const status = await getAdmissionsStatus();
  return (
    <section className="section admissions surface-forest" id="admissions" aria-labelledby="admissions-title">
      <div className="admissions__bg" aria-hidden="true">
        <img src="/images/opt/hero-3-1200.webp" srcSet="/images/opt/hero-3-800.webp 800w, /images/opt/hero-3-1200.webp 1200w, /images/opt/hero-3-1600.webp 1600w" sizes="100vw" alt="" width="1600" height="750" loading="lazy" decoding="async" data-parallax-img />
      </div>

      <div className="container grid-12 admissions__grid">
            <div className="admissions__info">
              <p className="eyebrow" data-reveal>Admissions</p>
              <h2 id="admissions-title" data-split>Begin Your Child's Journey <em>at AAEMS.</em></h2>

              <p className="admissions__status" data-reveal><span className="admissions__status-dot" aria-hidden="true"></span><span>{status.open ? status.notice : (<><strong>Admissions are closed for now.</strong> Please keep checking our website for the next academic year. You are welcome to visit the campus and meet our teachers in the meantime.</>)}</span></p>

              <div className="admissions__process" data-reveal>
                <h3 className="admissions__sub">How admission works</h3>
                <p className="admissions__process-note">Admission to Grades 1–10 is by entrance examination. When admissions open, the process follows four steps.</p>
                <ol className="steps">
                  <li><span className="numeral">1</span><div><h4>Enquire &amp; Visit</h4><p>Call or email the school office. We encourage every family to visit the campus with their child before applying.</p></div></li>
                  <li><span className="numeral">2</span><div><h4>Register</h4><p>Complete the registration form and pay the registration fee.</p></div></li>
                  <li><span className="numeral">3</span><div><h4>Entrance Examination</h4><p>Your child sits the entrance examination on the announced date.</p></div></li>
                  <li><span className="numeral">4</span><div><h4>Admission &amp; Documents</h4><p>If a place is offered, submit the required documents and complete the fee formalities.</p></div></li>
                </ol>
                <a className="link-arrow" href="/admissions">Admissions in full <svg className="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              </div>

              <address className="admissions__contact" data-reveal>
                <a href="tel:+919673967712"><svg className="i" aria-hidden="true"><use href="#i-phone"/></svg><span><small>Call the school office</small>96739 67712</span></a>
                <a href="tel:+919125672991"><svg className="i" aria-hidden="true"><use href="#i-phone"/></svg><span><small>Or</small>91256 72991</span></a>
                <a href="mailto:info@aaems.in"><svg className="i" aria-hidden="true"><use href="#i-mail"/></svg><span><small>Email</small>info@aaems.in</span></a>
                <a href="https://www.google.com/maps/search/?api=1&amp;query=Ali+Allana+English+Medium+School+Akkalkuwa" target="_blank" rel="noopener"><svg className="i" aria-hidden="true"><use href="#i-pin"/></svg><span><small>Visit</small>Akkalkuwa, Dist. Nandurbar, Maharashtra — 425415</span></a>
              </address>
            </div>

        <div className="admissions__form" id="visit" data-reveal style={{ "--d": "150ms" } as CSSProperties}>
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
