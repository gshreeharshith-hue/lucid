import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

/** Served at /sitemap.xml. Add new public pages here. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/app"].map((path) => ({ url: new URL(path, site.url).href }));
}
