import {
  createCssVariablesTheme,
  createHighlighterCore,
  type HighlighterCore,
} from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

const THEME = "lucid";

// Each import() becomes its own small file, downloaded only when a result
// contains that language. Importing all of Shiki would ship ~200 grammars.
const grammars = {
  python: () => import("shiki/langs/python.mjs"),
  java: () => import("shiki/langs/java.mjs"),
  cpp: () => import("shiki/langs/cpp.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  c: () => import("shiki/langs/c.mjs"),
  go: () => import("shiki/langs/go.mjs"),
  rust: () => import("shiki/langs/rust.mjs"),
  csharp: () => import("shiki/langs/csharp.mjs"),
  php: () => import("shiki/langs/php.mjs"),
  ruby: () => import("shiki/langs/ruby.mjs"),
  kotlin: () => import("shiki/langs/kotlin.mjs"),
  swift: () => import("shiki/langs/swift.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
};

type Grammar = keyof typeof grammars;

function isSupported(language: string): language is Grammar {
  return Object.hasOwn(grammars, language);
}

// One shared instance: creating a highlighter is the expensive part.
let shared: Promise<HighlighterCore> | undefined;

export interface CodeToken {
  content: string;
  color?: string;
}

export type Tokenize = (code: string) => CodeToken[][];

/**
 * Loads what's needed for a language and returns a function that splits code
 * into coloured tokens, or null if the language isn't supported.
 *
 * Loading is async but the returned function isn't, so a code block that is
 * still streaming in can be re-highlighted on each chunk without flickering.
 */
export async function loadTokenizer(
  language: string,
): Promise<Tokenize | null> {
  if (!isSupported(language)) return null;

  shared ??= createHighlighterCore({
    themes: [createCssVariablesTheme({ name: THEME })],
    engine: createJavaScriptRegexEngine(),
  });
  const highlighter = await shared;
  // Shiki skips grammars it has already loaded.
  await highlighter.loadLanguage(grammars[language]);

  return (code) =>
    highlighter.codeToTokensBase(code, { lang: language, theme: THEME });
}
