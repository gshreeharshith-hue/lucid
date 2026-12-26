import type { Metadata, Viewport } from "next";

import { BackgroundFx } from "@/components/BackgroundFx";
import { fontVariables } from "@/lib/fonts";
import { site } from "@/lib/site";
import { themeInitScript } from "@/lib/theme";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: ${site.tagline}`,
    // Child pages set just "Explain code" and get "Explain code | Lucid".
    template: `%s | ${site.name}`,
  },
  description: site.description,
  // Titles and descriptions for link previews are copied from each page's own.
  // Don't set openGraph in a page: it replaces this one and drops the image.
  openGraph: { type: "website", siteName: site.name, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the inline script may remove `dark` before React
    // loads, so this one element can legitimately differ from the server's HTML.
    // data-scroll-behavior tells Next to skip smooth scrolling on page changes.
    <html
      lang="en"
      className={`dark ${fontVariables} antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <BackgroundFx />
        {children}
      </body>
    </html>
  );
}
