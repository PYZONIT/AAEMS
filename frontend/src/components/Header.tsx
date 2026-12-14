import type { CSSProperties } from "react";
import { getContact, getPage, getSite } from "@/lib/content";
import Icon from "./Icon";

/** lib/site.js marks the current section by this id: the first part of the item's path ("/about#x" → "about"). */
function navId(href: string, n: number, taken: Set<string>) {
  let id = href.replace(/^\/+/, "").split(/[/#?]/)[0] || "home";
  if (taken.has(id)) id = `${id}-${n}`;
  taken.add(id);
  return id;
}

/**
 * Site header. Rendered on the server; open/close behaviour, the current-page
 * marker and the scrolled state are applied by lib/site.js.
 * The menu's wording and links are edited under Website pages → Menu & footer links.
 */
export default async function Header() {
  const [contact, { menu }, { school }] = await Promise.all([getContact(), getPage("menu"), getSite()]);
  const taken = new Set<string>();
  const nav = menu.items.map((item, n) => ({ ...item, id: navId(item.href, n, taken), children: item.children.length ? item.children : null }));
  return (
    <header className="site-header" data-header>
      <div className="site-header__inner">
        <a className="brand" href="/" aria-label={`${school.name} — home`}>
          <img className="brand__emblem brand__on-light" src="/images/logo-emblem.svg" alt="" width="47" height="48" loading="lazy" />
          <img className="brand__wordmark brand__on-light" src="/images/logo-wordmark-dark.svg" alt={school.name} width="154" height="30" loading="lazy" />
          <img className="brand__emblem brand__on-dark" src="/images/logo-emblem-light.svg" alt="" width="47" height="48" loading="lazy" />
          <img className="brand__wordmark brand__on-dark" src="/images/logo-wordmark-light.svg" alt="" width="154" height="30" loading="lazy" />
        </a>

        <nav className="primary-nav" id="primary-nav" aria-label="Primary">
          <ul className="primary-nav__list">
            {nav.map((item, n) => (
              <li key={item.id} className={`nav-item${item.children ? " has-menu" : ""}`} style={{ "--n": n } as CSSProperties}>
                <div className="nav-item__row">
                  <a className="nav-link" href={item.href} data-nav={item.id}>
                    {item.label}
                  </a>
                  {item.children ? (
                    <button className="nav-toggle" type="button" aria-expanded="false" aria-controls={`menu-${item.id}`}>
                      <span className="visually-hidden">{item.label} submenu</span>
                      <Icon name="chevron" />
                    </button>
                  ) : null}
                </div>
                {item.children ? (
                  <div className="menu" id={`menu-${item.id}`}>
                    <div className="menu__inner">
                      {item.children.map((child, i) => (
                        <a className="menu__link" href={child.href} key={child.href + child.title + i}>
                          <span className="menu__title">{child.title}</span>
                          <span className="menu__desc">{child.desc}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>

          <div className="primary-nav__foot">
            <a className="btn btn--gold btn--block" href={menu.button.href}>
              {menu.button.label} <Icon name="arrow" />
            </a>
            <div className="primary-nav__quick">
              <a href={contact.phones[0].href}>
                <Icon name="phone" />
                <span><small>{menu.call_label}</small>{contact.phones[0].label}</span>
              </a>
              <a href={`mailto:${contact.email}`}>
                <Icon name="mail" />
                <span><small>{menu.email_label}</small>{contact.email}</span>
              </a>
            </div>
          </div>
        </nav>

        <div className="header-actions">
          <a className="btn btn--sm header-cta" href={menu.button.href} data-magnetic>
            {menu.button.label} <Icon name="arrow" />
          </a>
          <button className="burger" type="button" aria-expanded="false" aria-controls="primary-nav" data-burger>
            <span></span>
            <span></span>
            <span className="visually-hidden">Menu</span>
          </button>
        </div>
      </div>
    </header>
  );
}
