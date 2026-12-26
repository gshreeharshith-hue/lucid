/**
 * Single source of truth for brand copy and links.
 * Metadata, the navbar, the footer and the OG image all read from here, so a
 * change (e.g. your GitHub URL) only ever happens in one place.
 */

// Social crawlers need absolute URLs for the OG image. Vercel injects its own
// production domain at build time, so deployments work without extra config.
function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export const site = {
  name: "Lucid",
  tagline: "See through your code.",
  description:
    "Paste any code and get a clear, structured AI explanation: line-by-line breakdowns, complexity analysis, bug detection and optimization tips.",
  url: getSiteUrl(),
  author: "Shree Harshith Gudla",
  links: {
    github: "https://github.com/gshreeharshith-hue",
    linkedin: "https://www.linkedin.com/in/shree-harshith-gudla-a207a7384/",
  },
} as const;

export interface NavItem {
  label: string;
  href: string;
}

// "/#id" rather than "#id" so the links still work from other pages.
export const navItems: readonly NavItem[] = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
];
