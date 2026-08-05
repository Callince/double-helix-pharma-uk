/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== "production";

// Content Security Policy. 'unsafe-inline' is required because Next App Router and
// styled-jsx emit inline scripts/styles without nonces; the sanitiser (lib/sanitize.ts)
// is the primary defence for stored content, with CSP as defence-in-depth (no plugins,
// no framing, restricted connect/frame origins). 'unsafe-eval'/ws: are dev-only (HMR).
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.googletagmanager.com https://cdn-cookieyes.com${isDev ? " 'unsafe-eval'" : ""}`,
  `connect-src 'self' https://challenges.cloudflare.com https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com https://cdn-cookieyes.com https://log.cookieyes.com${isDev ? " ws:" : ""}`,
  "frame-src 'self' https://challenges.cloudflare.com",
  "worker-src 'self' blob:",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];
if (!isDev) {
  securityHeaders.push({
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  });
}

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // Consolidate to the canonical apex host (www -> non-www, 308).
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.doublehelixpharma.co.uk" }],
        destination: "https://doublehelixpharma.co.uk/:path*",
        permanent: true,
      },
      // Bounce the Vercel system domain to the canonical host (closes the public duplicate).
      {
        source: "/:path*",
        has: [{ type: "host", value: "double-helix-pharma-goodson-s-projects.vercel.app" }],
        destination: "https://doublehelixpharma.co.uk/:path*",
        permanent: true,
      },
      { source: "/insights", destination: "/blog", permanent: true },
      { source: "/insights/:slug", destination: "/blog/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
