import type { Monaco } from "@monaco-editor/react";

/**
 * Brand themes for the editor. Monaco paints with its own engine and can't read
 * CSS variables, so the --syntax-* and surface values from globals.css have to
 * be repeated here as hex.
 */
export const DARK_THEME = "lucid-dark";
export const LIGHT_THEME = "lucid-light";

interface Palette {
  background: string;
  foreground: string;
  keyword: string;
  type: string;
  string: string;
  number: string;
  comment: string;
  lineNumber: string;
  lineHighlight: string;
  selection: string;
  cursor: string;
}

const dark: Palette = {
  background: "#12121a",
  foreground: "#ededf0",
  keyword: "#a78bfa",
  type: "#67e8f9",
  string: "#86efac",
  number: "#fbbf24",
  comment: "#7d7d8c",
  lineNumber: "#5a5a68",
  lineHighlight: "#1a1a24",
  selection: "#8b5cf655",
  cursor: "#22d3ee",
};

const light: Palette = {
  background: "#ffffff",
  foreground: "#14141c",
  keyword: "#6d28d9",
  type: "#0e7490",
  string: "#15803d",
  number: "#b45309",
  comment: "#6b6b7b",
  lineNumber: "#9a9aa8",
  lineHighlight: "#f5f5fa",
  selection: "#8b5cf633",
  cursor: "#7c3aed",
};

export function defineThemes(monaco: Monaco) {
  defineTheme(monaco, DARK_THEME, "vs-dark", dark);
  defineTheme(monaco, LIGHT_THEME, "vs", light);
}

function defineTheme(
  monaco: Monaco,
  name: string,
  base: "vs" | "vs-dark",
  palette: Palette,
) {
  // Token colours are the one place Monaco wants hex without the "#".
  const rule = (token: string, color: string) => ({
    token,
    foreground: color.slice(1),
  });

  monaco.editor.defineTheme(name, {
    base,
    inherit: true,
    rules: [
      rule("", palette.foreground),
      rule("keyword", palette.keyword),
      rule("type", palette.type),
      rule("string", palette.string),
      rule("number", palette.number),
      rule("comment", palette.comment),
      rule("delimiter", palette.foreground),
    ],
    colors: {
      "editor.background": palette.background,
      "editor.foreground": palette.foreground,
      "editorLineNumber.foreground": palette.lineNumber,
      "editorLineNumber.activeForeground": palette.foreground,
      "editor.lineHighlightBackground": palette.lineHighlight,
      "editor.lineHighlightBorder": "#00000000",
      "editor.selectionBackground": palette.selection,
      "editorCursor.foreground": palette.cursor,
      "editor.placeholder.foreground": palette.comment,
      // Monaco colours nested brackets gold, pink and blue, which clashes with
      // the brand. Matching the text colour turns that off.
      "editorBracketHighlight.foreground1": palette.foreground,
      "editorBracketHighlight.foreground2": palette.foreground,
      "editorBracketHighlight.foreground3": palette.foreground,
      focusBorder: "#00000000",
    },
  });
}
