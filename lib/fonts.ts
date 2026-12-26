import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";

// next/font downloads these at build time and self-hosts them, so visitors make
// no request to Google and there is no layout shift while fonts load.
// Each font is exposed as a CSS variable, which globals.css maps to a utility.

/** Headings -> `font-display`. Only ships in weight 400, so never bold it. */
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

/** Body and UI -> `font-sans` (the default). */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

/** Code -> `font-mono`. */
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const fontVariables = [instrumentSerif, inter, jetbrainsMono]
  .map((font) => font.variable)
  .join(" ");
