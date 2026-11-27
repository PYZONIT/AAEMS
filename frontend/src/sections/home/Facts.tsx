export default function Facts() {
  return (
    <>
        <div className="facts-band">
          <ul className="facts container" aria-label="AAEMS at a glance" data-stagger>
            <li><strong>IB PYP Candidate School<a className="ast-link" href="#ib-status" aria-label="See IB candidacy statement">*</a></strong><span>Primary Years · Grades 1–5</span></li>
            <li><strong>Grades 1–10</strong><span>English medium of instruction</span></li>
            <li><strong>Co-educational</strong><span>In all grades</span></li>
            <li><strong>Boarding</strong><span>Std 6–10 · Boys &amp; girls</span></li>
          </ul>
        </div>

            <div className="band" aria-hidden="true">
          <div className="marquee" data-marquee="-1">
            <div className="marquee__track">
              <span className="marquee__item">Knowledge</span><i className="marquee__star"></i>
              <span className="marquee__item marquee__item--outline">Character</span><i className="marquee__star"></i>
              <span className="marquee__item marquee__item--serif">Service</span><i className="marquee__star"></i>
            </div>
          </div>
        </div>
    </>
  );
}
