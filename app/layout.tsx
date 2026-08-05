import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Fraunces, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ConditionalChrome } from "@/components/layout/ConditionalChrome";
import { JsonLd } from "@/components/seo/JsonLd";
import { ScrollAnimations } from "@/components/anim/ScrollAnimations";
import { organizationSchema, websiteSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import { getSiteConfig } from "@/lib/site-config";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  style: ["normal", "italic"],
});
const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const cfg = await getSiteConfig();
  const title = cfg.seo.metaTitle || `${site.name} — ${site.tagline}`;
  const description = cfg.seo.metaDescription || site.description;
  return {
    metadataBase: new URL(site.url),
    title: {
      default: title,
      template: `%s | Double Helix Pharma UK`,
    },
    description,
    applicationName: site.shortName,
    authors: [{ name: site.legalName }],
    creator: site.legalName,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: site.locale,
      url: site.url,
      siteName: site.name,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#042a63",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cfg = await getSiteConfig();
  return (
    <html
      lang="en-GB"
      className={`${fraunces.variable} ${hanken.variable} ${plexMono.variable}`}
    >
      <body className="flex min-h-screen flex-col font-sans">
        {/* Consent Mode v2 — default everything to denied BEFORE GA config runs, so
            no analytics/ads cookies fire until the user consents. gtag() only pushes
            to dataLayer here, so ordering within this inline block is what matters. */}
        <Script id="consent-default" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  wait_for_update: 500,
});
gtag('js', new Date());
gtag('config', 'G-1K6NXVFBRF');`}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-1K6NXVFBRF"
          strategy="afterInteractive"
        />
        {/* CookieYes CMP — renders the banner and calls gtag('consent','update',…)
            when the user chooses. Replace YOUR_COOKIEYES_ID with the ID from your
            install snippet (cdn-cookieyes.com/client_data/<ID>/script.js) and enable
            "Google Consent Mode" in the CookieYes dashboard. */}
        <Script
          id="cookieyes"
          src="https://cdn-cookieyes.com/client_data/YOUR_COOKIEYES_ID/script.js"
          strategy="afterInteractive"
        />
        {/* The header logo is the LCP element — preload it first, high priority. */}
        <link rel="preload" href="/logo-web.webp" as="image" fetchPriority="high" />
        <JsonLd data={[organizationSchema(cfg), websiteSchema()]} />
        <ScrollAnimations />
        <ConditionalChrome header={<Header />} footer={<Footer />}>
          {children}
        </ConditionalChrome>
        <SpeedInsights />
      </body>
    </html>
  );
}
