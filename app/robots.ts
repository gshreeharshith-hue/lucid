import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

/** Served at /robots.txt. The API only answers POST requests, so skip it. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: new URL("/sitemap.xml", site.url).href,
  };
}
