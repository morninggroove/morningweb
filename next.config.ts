import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

// Content-Security-Policy: only this site, Supabase (images, admin uploads), Cloudflare Turnstile
// (spam check) and Sentry (error reports) may load or receive anything. Inline scripts stay
// allowed: the per-request nonce alternative would turn off static pages (see the Next.js CSP
// guide), and every page here is prerendered. Framing, plugins and <base> changes are blocked.
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase}`,
  "font-src 'self'",
  `connect-src 'self' ${supabase} https://challenges.cloudflare.com https://*.sentry.io`,
  "frame-src https://challenges.cloudflare.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Only where everything is served over https (not the local database at http://127.0.0.1).
  ...(supabase.startsWith("https://") ? ["upgrade-insecure-requests"] : []),
].join("; ");

const SITE_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      { source: "/:path*", headers: SITE_HEADERS },
      // Sign-in links carry a one-time token in the address: never send it on as a referrer.
      { source: "/admin/auth/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/newsletter/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
};

export default nextConfig;
