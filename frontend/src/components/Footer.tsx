import { Inline, Paragraphs } from "@/components/Text";
import { getPage, getSite } from "@/lib/content";
import { toContact } from "@/lib/contact";

export default async function Footer() {
  const [site, { footer }] = await Promise.all([getSite(), getPage("menu")]);
  const contact = toContact(site.contact);
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="/" aria-label={`${site.school.name} — home`}>
              <img src="/images/logo-stacked-light.svg" alt={site.school.name} width="184" height="159" loading="lazy" />
            </a>
            <p>{site.footer.blurb}</p>
          </div>

          {footer.columns.map((col, n) => (
            <nav className="footer-col" aria-label={col.title} key={col.title + n}>
              <h2>{col.title}</h2>
              <ul>
                {col.links.map((link, i) => (
                  <li key={link.href + i}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="footer-col footer-contact">
            <h2>{footer.contact_title}</h2>
            <address>
              <p>
                <strong>{site.school.name}</strong>
                {contact.addressLines.map((line, i) => (
                  <span key={line}>
                    {i > 0 ? <br /> : null}
                    {line}
                  </span>
                ))}
              </p>
              <p>
                {contact.phones.map((phone, i) => (
                  <span key={phone.href}>
                    {i > 0 ? " / " : null}
                    <a href={phone.href}>{phone.label}</a>
                  </span>
                ))}
                <br />
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </p>
            </address>
            {/* The official site lists no social media accounts. Add verified profile links here when the school supplies them. */}
          </div>
        </div>

        <div className="footer-ib" id="ib-status">
          <img src="/images/ib-in-candidacy-240.webp" alt="IB In Candidacy logo" width="100" height="100" loading="lazy" />
          <div>
            <Paragraphs text={site.ib_statement.body} />
            <Paragraphs text={site.ib_statement.footnote} />
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © <span data-year>2026</span> {site.school.name} ({site.school.short}). {footer.rights} <a href="/privacy">{footer.privacy_label}</a>
          </p>
          <p className="footer-bottom__motto">
            <Inline text={site.footer.motto} />
          </p>
          <p className="footer-credit">
            Designed &amp; built by{" "}
            <a href="https://pyzon.in/?utm_source=aaems.in&utm_medium=referral&utm_campaign=website_footer" target="_blank" rel="noopener" aria-label="Pyzon IT Solutions Pvt Ltd (opens in a new tab)">
              Pyzon IT Solutions Pvt Ltd
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
