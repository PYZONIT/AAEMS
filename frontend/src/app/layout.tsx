import MobileBar from "@/components/MobileBar";
import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ChromeBottom, ChromeTop } from "@/components/SiteChrome";
import Announcement from "@/components/Announcement";
import PreviewBar from "@/components/PreviewBar";
import { SiteProvider } from "@/components/SiteProvider";
import { plainText } from "@/components/Text";
import { SITE_URL, school as schoolFacts } from "@/data/site";

// The trust that runs the school, for search engines (not shown on the page)
const TRUST = schoolFacts.trust;
import { getPage, getSite } from "@/lib/content";
import { toContact, type Contact } from "@/lib/contact";
import { shareImage } from "@/lib/meta";

// Headings: Plus Jakarta Sans. Text: Inter. Both are variable fonts, so every weight is available.
const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});
const sans = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-inter",
  display: "swap",
});

// Home (Launch Handbook E7–E9): title and description are edited under Website pages → Home page.
// Inner pages set their own through lib/content.ts.
export async function generateMetadata(): Promise<Metadata> {
  const [{ seo }, { school }] = await Promise.all([getPage("home"), getSite()]);
  const title = plainText(seo.title);
  const description = plainText(seo.description);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: "%s — AAEMS, Akkalkuwa" },
    description,
    alternates: { canonical: "/" },
    openGraph: { type: "website", siteName: school.name, title, description, url: "/", locale: "en_IN", images: [shareImage("home", seo.image)] },
    icons: {
      icon: [
        { url: "/images/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/images/icon-192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: "/images/apple-touch-icon.png",
    },
  };
}

export const viewport: Viewport = { themeColor: "#FFFFFF" };

function schoolJsonLd(contact: Contact, school: { name: string; short: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "School",
    name: school.name,
    alternateName: school.short,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/images/icon-192.png`,
    image: `${SITE_URL}/images/og-image.jpg`,
    email: contact.email,
    telephone: contact.phones.map((p) => p.href.replace("tel:", "")),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Akkalkuwa",
      addressRegion: "Maharashtra",
      postalCode: "425415",
      addressCountry: "IN",
    },
    parentOrganization: { "@type": "Organization", name: TRUST },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [site, forms, menu] = await Promise.all([getSite(), getPage("forms"), getPage("menu")]);
  const contact = toContact(site.contact);
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks the document as scripted before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteProvider contact={contact} forms={forms}>
          <ChromeTop />
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <ChromeBottom />
          <MobileBar labels={menu.phone_bar} />
          {site.announcement.visible && site.announcement.text ? <Announcement text={site.announcement.text} link={site.announcement.link} /> : null}
        </SiteProvider>
        <Suspense fallback={null}>
          <PreviewBar />
        </Suspense>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schoolJsonLd(contact, site.school)).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
