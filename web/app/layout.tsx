import type { Metadata } from "next";
import Script from "next/script";
import { INDEXABLE } from "@/lib/indexing";
import { Google_Sans } from "next/font/google";
import AnalyticsEvents from "@/components/AnalyticsEvents";
import CookieNotice from "@/components/CookieNotice";
import HeaderState from "@/components/HeaderState";
import Motion from "@/components/Motion";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import WhatsAppButton from "@/components/WhatsAppButton";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

/* One family for the whole site: Google Sans as a variable font, so every weight it has (400 to 700)
   comes from one file per script. Headings and body text both use it (globals.css). */
const sans = Google_Sans({ variable: "--font-sans", subsets: ["hebrew", "latin"], display: "swap" });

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
    <html lang="he-IL" dir="rtl" className={sans.variable}>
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
