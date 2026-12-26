import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The image renderer can't use next/font (it needs raw font files, and doesn't
// support woff2), so we read .woff files from the @fontsource packages instead.
// Those are pinned to v5 in package.json because v6 ships only woff2.
// This runs once at build time: the result is served as a static PNG.
const fontsDir = join(process.cwd(), "node_modules/@fontsource");
const [serif, serifItalic, inter, icon] = await Promise.all([
  readFile(
    join(
      fontsDir,
      "instrument-serif/files/instrument-serif-latin-400-normal.woff",
    ),
  ),
  readFile(
    join(
      fontsDir,
      "instrument-serif/files/instrument-serif-latin-400-italic.woff",
    ),
  ),
  readFile(join(fontsDir, "inter/files/inter-latin-400-normal.woff")),
  readFile(join(process.cwd(), "app/icon.svg"), "base64"),
]);

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        backgroundColor: "#0a0a0f",
        backgroundImage:
          "radial-gradient(circle at 50% 0%, rgba(139, 92, 246, 0.35), rgba(10, 10, 15, 0) 60%)",
        color: "#ededf0",
        fontFamily: "Instrument Serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        {/* next/image does not work here: this JSX becomes a PNG, not a web page. */}
        <img
          src={`data:image/svg+xml;base64,${icon}`}
          width={80}
          height={80}
          alt=""
        />
        <div style={{ fontSize: 72, lineHeight: 1 }}>{site.name}</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ display: "flex", gap: 28, fontSize: 124, lineHeight: 1 }}>
          <span>See through</span>
          <span
            style={{
              fontStyle: "italic",
              paddingRight: 12,
              backgroundImage:
                "linear-gradient(100deg, #a78bfa, #818cf8, #22d3ee)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            your code.
          </span>
        </div>
        <div style={{ fontFamily: "Inter", fontSize: 32, color: "#8a8a98" }}>
          Clear, structured AI explanations for any snippet.
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
        {
          name: "Instrument Serif",
          data: serifItalic,
          style: "italic",
          weight: 400,
        },
        { name: "Inter", data: inter, style: "normal", weight: 400 },
      ],
    },
  );
}
