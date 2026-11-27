import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ChromeBottom, ChromeTop } from "@/components/SiteChrome";
import { SITE_URL, contact, school } from "@/data/site";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});
const sans = DM_Sans({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-dm-sans",
  display: "swap",
});
const accent = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const description =
  "Ali Allana English Medium School (AAEMS), Akkalkuwa — an English-medium, co-educational school for Grades 1–10, rooted in faith and character. Candidate School for the IB Primary Years Programme.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ali Allana English Medium School, Akkalkuwa — Where Knowledge Meets Character",
    template: "%s — Ali Allana English Medium School, Akkalkuwa",
  },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: school.name,
    title: "Ali Allana English Medium School, Akkalkuwa",
    description:
      "An English-medium, co-educational school for Grades 1–10, rooted in faith and character. Candidate School for the IB Primary Years Programme.",
    url: "/",
    locale: "en_IN",
    images: [{ url: "/images/og-image.jpg", alt: "The AAEMS campus, Akkalkuwa" }],
  },
  icons: {
    icon: [
      { url: "/images/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/images/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/images/apple-touch-icon.png",
  },
};

export const viewport: Viewport = { themeColor: "#FBF9F3" };

const schoolJsonLd = {
  "@context": "https://schema.org",
  "@type": "School",
  name: school.name,
  alternateName: school.short,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/images/icon-192.png`,
  image: `${SITE_URL}/images/og-image.jpg`,
  email: contact.email,
  telephone: ["+91 96739 67712", "+91 91256 72991"],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Akkalkuwa",
    addressRegion: "Maharashtra",
    postalCode: "425415",
    addressCountry: "IN",
  },
  parentOrganization: { "@type": "Organization", name: school.trust },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${accent.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks the document as scripted before first paint, so the intro curtain is in place. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <ChromeTop />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <ChromeBottom />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schoolJsonLd) }} />
      </body>
    </html>
  );
}
