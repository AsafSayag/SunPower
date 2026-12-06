import type { Metadata } from "next";
import Script from "next/script";
import { INDEXABLE } from "@/lib/indexing";
import localFont from "next/font/local";
import AccessibilityWidget from "@/components/AccessibilityWidget";
import AnalyticsEvents from "@/components/AnalyticsEvents";
import CookieNotice from "@/components/CookieNotice";
import HeaderState from "@/components/HeaderState";
import Motion from "@/components/Motion";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import WhatsAppButton from "@/components/WhatsAppButton";
import { A11Y_BOOT } from "@/lib/a11y";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

/* One family for the whole site: Google Sans as a variable font, so every weight it has (400 to 700)
   comes from one file per script. Headings and body text both use it (globals.css, --font-sans).
   The files are the Hebrew and Latin cuts Google Fonts serves, kept in app/fonts so the build needs no
   download. Each call is one file under the one family name, with the range of letters it covers
   (as Google gives it), so the browser takes each letter from the right file. The Latin call sets
   --font-sans: the family, then Arial sized to match it, so the text does not jump when the font arrives. */
const googleSans = localFont({
  src: "./fonts/google-sans-latin.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Arial",
  variable: "--font-sans",
  declarations: [
    { prop: "font-family", value: "googleSans" },
    { prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
  ],
});
// The call itself adds the Hebrew file to the googleSans family; nothing reads the constant.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const googleSansHebrew = localFont({
  src: "./fonts/google-sans-hebrew.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  adjustFontFallback: "Arial",
  declarations: [
    { prop: "font-family", value: "googleSans" },
    { prop: "unicode-range", value: "U+0307-0308, U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F" },
  ],
});

/* Bebas Neue, tall condensed capitals, only for the English slogan in the home page's opening film
   (HeroVideo). Latin letters only; kept in app/fonts like Google Sans. */
const bebasNeue = localFont({
  src: "./fonts/bebas-neue-latin.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-slogan",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // The existing Search Console property is verified by this tag on the old site.
  // Dropping it would cancel the owner's verification and everyone's access with it.
  verification: { google: "M6MaX4WN-R5du80VSoes1cGDdGSzcgwyIz73se511Xk" },
  icons: {
    icon: [
      { url: "/wp-content/uploads/2022/03/favicon-150x150.png", sizes: "32x32" },
      { url: "/wp-content/uploads/2022/03/favicon-300x300.png", sizes: "192x192" },
    ],
    apple: "/wp-content/uploads/2022/03/favicon-300x300.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The accessibility menu's boot script changes <html> before React loads, so React must not object.
    <html lang="he-IL" dir="rtl" className={`${googleSans.variable} ${bebasNeue.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies the visitor's accessibility choices before the page draws (lib/a11y.ts). */}
        <script dangerouslySetInnerHTML={{ __html: A11Y_BOOT }} />
      </head>
      <body>
        {/* The backdrop of every light section: a very pale sky with slow drifting light. */}
        <div className="page-aura" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <a href="#main" className="skip-link">
          דילוג לתוכן
        </a>
        <SiteHeader />
        <HeaderState />
        <Motion />
        {children}
        <SiteFooter />
        <WhatsAppButton />
        <AccessibilityWidget />
        <AnalyticsEvents />
        {/* Set NEXT_PUBLIC_GA_ID only on the live site, so test visits do not reach the business's data.
            Analytics loads only after the visitor agrees in the cookie notice. */}
        <CookieNotice gaId={process.env.NEXT_PUBLIC_GA_ID} />
      </body>
      {/* Accessibility widget the old site loads (Enable). The license is tied to the live domain. */}
      {INDEXABLE && (
        <Script
          src="https://cdn.enable.co.il/licenses/enable-L10876f6qx0ap7z8-0222-27146/init.js"
          strategy="lazyOnload"
        />
      )}
    </html>
  );
}
