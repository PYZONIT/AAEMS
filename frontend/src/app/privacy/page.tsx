import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import SiteScripts from "@/components/SiteScripts";

/** The date this page went live. Change it whenever the text below changes. */
const LAST_UPDATED = "8 December 2026";

export const metadata: Metadata = pageMeta(
  "/privacy",
  "Privacy",
  "How Ali Allana English Medium School, Akkalkuwa, collects, uses and keeps the details families and job applicants send through this website.",
);

/** Privacy page (Launch Handbook A11). The text is the handbook's H1, published as written. */
export default function PrivacyPage() {
  return (
    <>
      <section className="section legal surface-ivory" aria-labelledby="privacy-title">
        <div className="container legal__inner">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Privacy</span>
          </nav>
          <h1 id="privacy-title">Privacy</h1>
          <p className="lead">
            Ali Allana English Medium School respects the privacy of every family, student and applicant. This page explains what we collect through this website and how we use it.
          </p>

          <h2>What we collect</h2>
          <ul>
            <li>
              <strong>Enquiries and visit requests:</strong> the parent&rsquo;s or guardian&rsquo;s name, mobile number and email address, the grade sought, whether the child would be a day scholar or a boarder, a preferred date and time for a visit, and your message.
            </li>
            <li>
              <strong>Job applications:</strong> your name, contact details, the role you are applying for, your note to us, your CV and any link you share to a demonstration lesson or portfolio.
            </li>
            <li>
              <strong>Use of the website:</strong> this website does not use advertising cookies. If we count visits to our pages, we do so without identifying you.
            </li>
          </ul>

          <h2>Why we collect it</h2>
          <p>
            We use your details only to answer your enquiry, arrange your visit, or consider your application. We do not sell your details, and we do not share them with anyone outside the school and the Jamia Islamia Ishaatul Uloom Trust, except where the law requires it.
          </p>

          <h2>Who sees it</h2>
          <p>
            Enquiries and visit requests go to the school office. Job applications go to the school&rsquo;s recruitment team. Our website and email are run on services provided by trusted third-party companies, which store this information on our behalf.
          </p>

          <h2>How long we keep it</h2>
          <p>
            We keep enquiries and job applications for one year after our last contact with you, and then delete them. If your child joins the school, or you join our staff, your details become part of the school&rsquo;s records.
          </p>

          <h2>Children</h2>
          <p>
            We ask only parents and guardians to send us information about a child. Photographs of students on this website are published with the consent of their parents. If you would like a photograph of your child removed, tell the school office and we will remove it.
          </p>

          <h2>Maps and calendar</h2>
          <p>
            Our Contact and Calendar pages show a Google map and a Google calendar. Google may collect information when you use them, under its own privacy policy.
          </p>

          <h2>Your choices</h2>
          <p>
            You may ask us at any time what details we hold about you, ask us to correct them, or ask us to delete them. Write to <a href="mailto:info@aaems.in">info@aaems.in</a> or call <a href="tel:+919673967712">96739 67712</a>.
          </p>

          <h2>Changes</h2>
          <p>If we change this page, we will show the new date here. Last updated: {LAST_UPDATED}.</p>
        </div>
      </section>
      <SiteScripts />
    </>
  );
}
