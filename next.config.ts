import type { NextConfig } from "next";

const securityHeaders = [
  // Browsers must trust our file types and not guess them.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites see which site a visitor came from, but not the page.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Lucid never needs these, so no script on the page can ask for them.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  // frame-ancestors stops other sites from embedding Lucid to trick clicks.
  // There is no script-src rule: a strict one needs a new random value on every
  // request, and our pages are built once and served as static files.
  {
    key: "Content-Security-Policy",
    value:
      "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
  },
];

const nextConfig: NextConfig = {
  // Don't announce the framework in every response.
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  // Pages are prerendered to static HTML unless we opt into request-time work.
  cacheComponents: true,
  // Links prefetch only a route's reusable static shell, so navigation feels instant
  // without downloading every page up front.
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
