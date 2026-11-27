import { contact, footerNav, ibStatement, school } from "@/data/site";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-marquee" aria-hidden="true">
        <div className="marquee" data-marquee="1">
          <div className="marquee__track">
            <span className="marquee__item marquee__item--outline">Rooted in Faith</span>
            <i className="marquee__star"></i>
            <span className="marquee__item">Driven by Excellence</span>
            <i className="marquee__star"></i>
            <span className="marquee__item marquee__item--serif">Committed to Justice</span>
            <i className="marquee__star"></i>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="/" aria-label={`${school.name} — home`}>
              <img src="/images/logo-stacked-light.svg" alt={school.name} width="184" height="159" loading="lazy" />
            </a>
            <p>{school.blurb}</p>
            <p className="footer-motto">{school.pillars}</p>
          </div>

          {footerNav.map((col) => (
            <nav className="footer-col" aria-label={col.title} key={col.title}>
              <h2>{col.title}</h2>
              <ul>
                {col.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="footer-col footer-contact">
            <h2>Get in Touch</h2>
            <address>
              <p>
                <strong>{school.name}</strong>
                {contact.addressLines[0]}
                <br />
                {contact.addressLines[1]}
              </p>
              <p>
                <a href={contact.phones[0].href}>{contact.phones[0].label}</a> /{" "}
                <a href={contact.phones[1].href}>{contact.phones[1].label}</a>
                <br />
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </p>
            </address>
            {/* The official site lists no social media accounts. Add verified profile links here when the school supplies them. */}
          </div>
        </div>

        <div className="footer-ib" id="ib-status">
          <img src="/images/ib-in-candidacy.png" alt="IB In Candidacy logo" width="100" height="100" loading="lazy" />
          <div>
            <p>{ibStatement.body}</p>
            <p>
              {ibStatement.footnote}{" "}
              <a href={ibStatement.url} target="_blank" rel="noopener">
                www.ibo.org
              </a>
              .
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © <span data-year>2026</span> {school.name} ({school.short}). All rights reserved.
          </p>
          <p className="footer-bottom__motto">{school.motto}</p>
        </div>
      </div>
    </footer>
  );
}
