/**
 * Guesses a snippet's language from tell-tale syntax.
 *
 * Each clue adds points to one language and the highest total wins. It's a
 * heuristic, not a parser: fast enough to run on every keystroke, adds almost
 * nothing to the bundle, and the user can always override it in the dropdown.
 */

type Clue = readonly [pattern: RegExp, points: number];

const clues: Record<string, readonly Clue[]> = {
  python: [
    [/^\s*(async\s+)?def \w+\(.*\).*:\s*(#.*)?$/m, 5],
    [/^\s*(if|elif|else|for|while|try|except|with|class)\b.*:\s*(#.*)?$/m, 3],
    [/^\s*(from [\w.]+ )?import [\w., *]+$/m, 2],
    [/\b(None|True|False|self|elif)\b/, 2],
    [/\bprint\(/, 1],
  ],
  java: [
    [/\bpublic\s+(static\s+|final\s+|abstract\s+)*(class|interface|enum)\b/, 3],
    [/\bpublic static void main\s*\(String/, 6],
    [/\bSystem\.out\.print/, 6],
    [/^\s*import java[\w.]*\.[\w.*]+;/m, 6],
    [
      /\b(public|private|protected)\s+(static\s+)?(final\s+)?[\w<>[\]]+\s+\w+\s*\(/,
      3,
    ],
    [/\b(ArrayList|HashMap|List|Map)<\w+/, 2],
  ],
  cpp: [
    [
      /#include\s*<(iostream|vector|string|map|algorithm|memory|bits\/stdc\+\+\.h)>/,
      6,
    ],
    [/\bstd::/, 5],
    [/\busing namespace \w+;/, 6],
    [/\b(cout|cin)\s*(<<|>>)/, 5],
    [/\btemplate\s*</, 4],
    [/\bvector<\w+/, 3],
  ],
  c: [
    [/#include\s*<(stdio|stdlib|string|math|stdbool|stdint)\.h>/, 5],
    [/\b(printf|scanf|malloc|free|sizeof)\s*\(/, 2],
    [/\b(int|char|void|float|double)\s*\*?\s*\w+\s*\([^)]*\)\s*\{/, 2],
    [/\bstruct \w+\s*\{/, 1],
  ],
  javascript: [
    [/\b(const|let|var)\s+[\w{[][^=\n]*=/, 3],
    [/=>/, 2],
    [/\bfunction\s*\w*\s*\(/, 3],
    [/\bconsole\.\w+\(/, 4],
    [/\b(document|window|module\.exports)\b/, 3],
    [/===|!==/, 2],
    [/\brequire\(['"]/, 3],
  ],
  // TypeScript is JavaScript plus types, so it also inherits JavaScript's score.
  typescript: [
    [/\b(const|let|var)\s+\w+\s*:\s*[\w<>[\]{}| ]+=/, 4],
    [/[(,]\s*\w+\??:\s*(string|number|boolean|unknown|any|[A-Z]\w*)/, 4],
    [/^\s*(export\s+)?(interface \w+|type \w+(<.*>)?\s*=)/m, 4],
    [/\)\s*:\s*(string|number|boolean|void|Promise<|[A-Z]\w*)/, 3],
    [/\bas (const|string|number|unknown)\b/, 3],
  ],
  go: [
    [/^package \w+$/m, 6],
    [/\bfunc\s+(\(\w+ \*?\w+\)\s*)?\w+\(/, 5],
    [/:=/, 3],
    [/\bfmt\.\w+\(/, 4],
    [/\b(chan|defer|go func)\b/, 2],
  ],
  rust: [
    [/\bfn\s+\w+(<.*>)?\s*\(/, 5],
    [/\blet mut\b/, 5],
    [/\b(println|vec|format|panic)!/, 5],
    [/\bimpl(<.*>)?\s+\w+/, 3],
    [/->\s*(Option|Result|Vec|&|[iu](8|16|32|64|size)|bool|String)/, 3],
    [/&(mut\s+)?(str|self)\b/, 3],
  ],
  csharp: [
    [/^\s*using System(\.[\w.]+)?;/m, 6],
    [/\bConsole\.(Write|Read)/, 6],
    [/^\s*namespace [\w.]+/m, 3],
    [/\bstatic void Main\s*\(/, 6],
    [/\{\s*get;\s*(set;|init;)?/, 5],
    [
      /\b(public|private|protected|internal)\s+(static\s+)?(async\s+)?[\w<>[\]]+\s+\w+\s*\(/,
      2,
    ],
  ],
  php: [
    [/<\?php/, 10],
    [/\$\w+\s*=/, 4],
    [/\$this->/, 6],
    [/\becho\b/, 2],
    [/\bfunction\s+\w+\s*\(.*\$\w+/, 5],
  ],
  ruby: [
    [/^\s*def \w+[?!]?(\s*\(.*\))?\s*$/m, 4],
    [/^\s*end\s*$/m, 4],
    [/\bdo\s*\|.*\|/, 5],
    [/\bputs\b/, 4],
    [/\battr_(accessor|reader|writer)\b/, 6],
    [/\.(each|map|select)\s*(\{|do)/, 2],
  ],
  kotlin: [
    [/\bfun\s+(<.*>\s*)?[\w.]+\s*\(/, 6],
    [/\bval\s+\w+/, 4],
    [/\bdata class\b/, 5],
    [/\bprintln\(/, 1],
    [/\bwhen\s*(\(.*\))?\s*\{/, 3],
  ],
  swift: [
    [
      /\bfunc\s+\w+(<.*>)?\s*\(.*\)\s*(throws\s*)?(->\s*[\w[\]?<>: ]+)?\s*\{/,
      4,
    ],
    [/\b(guard|if) let\b/, 5],
    [/^\s*import (Foundation|SwiftUI|UIKit)$/m, 6],
    [/\blet\s+\w+\s*(:\s*\w+)?\s*=/, 1],
    [/\bfunc\s+\w+\(_ /, 5],
    [/->\s*(Int|String|Bool|Double|\[\w+\])/, 4],
  ],
  sql: [
    [/^\s*SELECT\b[\s\S]+\bFROM\b/im, 7],
    [
      /^\s*(INSERT INTO|UPDATE \w+ SET|DELETE FROM|CREATE TABLE|ALTER TABLE)\b/im,
      7,
    ],
    [/\b(LEFT |INNER |RIGHT )?JOIN\b[\s\S]+\bON\b/i, 3],
    [/\b(GROUP|ORDER) BY\b/i, 3],
  ],
};

/** Below this we'd be guessing, so it's more honest to say "not sure". */
const MIN_SCORE = 3;

export function detectLanguage(code: string): string | null {
  // Text in comments and strings ("import the data from...") is misleading.
  const source = stripNoise(code);
  if (!source.trim()) return null;

  const scores = Object.fromEntries(
    Object.entries(clues).map(([language, patterns]) => [
      language,
      patterns.reduce(
        (total, [pattern, points]) =>
          pattern.test(source) ? total + points : total,
        0,
      ),
    ]),
  );

  // Supersets: valid C also looks like C++, and any JavaScript is TypeScript.
  // Only prefer the superset when there's evidence specific to it.
  if (scores.typescript > 0) scores.typescript += scores.javascript;
  if (scores.cpp > 0) scores.cpp += scores.c;

  const [language, score] = Object.entries(scores).reduce((best, entry) =>
    entry[1] > best[1] ? entry : best,
  );
  return score >= MIN_SCORE ? language : null;
}

function stripNoise(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|\s)\/\/.*$/gm, "$1")
    .replace(/^\s*#(?!include|!).*$/gm, "")
    .replace(/"(?:[^"\\\n]|\\.)*"/g, '""');
}
