import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The old WordPress site serves every page with a trailing slash; keep it identical.
  trailingSlash: true,
  // The stylesheet stays a file of its own (inlineCss off). Inlined, the site's whole CSS went into
  // every page three times (the <style> and twice in the React data): 107KB of compressed HTML on the
  // home page against 26KB now, plus a 26KB stylesheet the browser keeps for every later page.
  // Measured on 06.12.2026: phone LCP 4.14s -> 3.98s on the home page, 3.45s -> 3.15s on contact.
  experimental: { inlineCss: false },
  images: {
    formats: ["image/avif", "image/webp"],
    // Uploaded media never changes under the same name, so optimized copies can be kept for a year.
    minimumCacheTTL: 31536000,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The dev server answers only pages opened at localhost; these let a phone on the same Wi-Fi open
  // it by the computer's address (http://10.0.0.x:3000) to test on a real device. Development only:
  // the built site ignores it.
  allowedDevOrigins: ["10.*.*.*", "192.168.*.*"],
  poweredByHeader: false,
  async headers() {
    const security = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      // Scripts only from the site itself, Google Analytics and Microsoft Clarity (both loaded after cookie
      // consent). Clarity's tag on www.clarity.ms loads its collector from scripts.clarity.ms; both are needed.
      // Inline scripts stay allowed: Next.js writes its page data inline, and nonces would make every
      // page dynamic (see node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md).
      // The dev server also needs eval. Framing, plugins, base tags and form targets are limited too.
      {
        key: "Content-Security-Policy",
        value: [
          `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""} https://*.googletagmanager.com https://*.google-analytics.com https://www.clarity.ms https://scripts.clarity.ms`,
          "frame-ancestors 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join("; "),
      },
    ];
    // Test environments must never reach Google. See lib/indexing.ts.
    const noindex = process.env.SITE_INDEXABLE === "true" ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [{ source: "/:path*", headers: [...security, ...noindex] }];
  },
  async redirects() {
    return [
      // Same behaviour as the old site (301 there, permanent here).
      { source: "/sitemap.xml", destination: "/sitemap_index.xml", permanent: true },
      { source: "/wp-sitemap.xml", destination: "/sitemap_index.xml", permanent: true },
      // WordPress feeds of the old site; there is no feed on the new one.
      { source: "/feed", destination: "/", permanent: true },
      { source: "/comments/feed", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
