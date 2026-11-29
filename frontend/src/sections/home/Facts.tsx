/** The "at a glance" strip under the hero */
export default function FactsStrip() {
  return (
      <div className="facts-band">
        <ul className="facts container" aria-label="AAEMS at a glance" data-stagger>
          <li><strong>IB PYP Candidate School<a className="ast-link" href="#ib-status" aria-label="See IB candidacy statement">*</a></strong><span>Primary Years · Grades 1–5</span></li>
          <li><strong>Grades 1–10</strong><span>English medium of instruction</span></li>
          <li><strong>Co-educational</strong><span>In all grades</span></li>
          <li><strong>Boarding</strong><span>Std 6–10 · Boys &amp; girls</span></li>
        </ul>
      </div>
  );
}
