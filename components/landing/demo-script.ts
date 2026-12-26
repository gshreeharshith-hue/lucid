/**
 * Content and timing for the hero demo, kept apart from the component so the
 * animation logic stays easy to read.
 */

export type TokenKind = "keyword" | "function" | "plain" | "muted";
type RawToken = readonly [kind: TokenKind, text: string];

// Highlighted by hand: loading a real highlighter for seven fixed lines would
// slow down the first thing visitors see.
const codeLines: readonly (readonly RawToken[])[] = [
  [
    ["keyword", "def "],
    ["function", "two_sum"],
    ["muted", "("],
    ["plain", "nums, target"],
    ["muted", "):"],
  ],
  [
    ["plain", "    seen "],
    ["muted", "= {}"],
  ],
  [
    ["keyword", "    for "],
    ["plain", "i, n "],
    ["keyword", "in "],
    ["function", "enumerate"],
    ["muted", "("],
    ["plain", "nums"],
    ["muted", "):"],
  ],
  [
    ["plain", "        need "],
    ["muted", "= "],
    ["plain", "target "],
    ["muted", "- "],
    ["plain", "n"],
  ],
  [
    ["keyword", "        if "],
    ["plain", "need "],
    ["keyword", "in "],
    ["plain", "seen"],
    ["muted", ":"],
  ],
  [
    ["keyword", "            return "],
    ["muted", "["],
    ["plain", "seen"],
    ["muted", "["],
    ["plain", "need"],
    ["muted", "], "],
    ["plain", "i"],
    ["muted", "]"],
  ],
  [
    ["plain", "        seen"],
    ["muted", "["],
    ["plain", "n"],
    ["muted", "] = "],
    ["plain", "i"],
  ],
];

export interface Token {
  kind: TokenKind;
  text: string;
  /** Position of the token's first character in the whole snippet. */
  start: number;
}

export interface DemoLine {
  tokens: readonly Token[];
  start: number;
  end: number;
}

// Working out every position once, here, means the component can find what to
// show with a simple subtraction instead of counting characters as it renders.
let offset = 0;
export const demoLines: readonly DemoLine[] = codeLines.map((rawTokens) => {
  const start = offset;
  const tokens = rawTokens.map(([kind, text]) => {
    const token: Token = { kind, text, start: offset };
    offset += text.length;
    return token;
  });
  return { tokens, start, end: offset };
});

export interface Keystroke {
  /** How many characters are visible after this keystroke. */
  visible: number;
  delayMs: number;
}

// One entry per typed character. Indentation is skipped, the way an editor
// auto-indents, and each new line starts with a short, human-looking pause.
export const keystrokes: readonly Keystroke[] = demoLines.flatMap((line) => {
  const text = line.tokens.map((token) => token.text).join("");
  const indent = text.length - text.trimStart().length;
  return Array.from({ length: text.length - indent }, (_, i) => ({
    visible: line.start + indent + i + 1,
    delayMs: i === 0 ? 260 : 32,
  }));
});

export interface DemoNote {
  label: string;
  text: string;
  /** 1-based line numbers this note explains; also what gets highlighted. */
  lines: readonly [from: number, to: number];
}

export const demoNotes: readonly DemoNote[] = [
  {
    label: "Summary",
    text: "Finds two numbers that add up to a target and returns their positions.",
    lines: [1, 1],
  },
  {
    label: "Line 2",
    text: "Think of “seen” as a notebook: each number we pass, and where it was.",
    lines: [2, 2],
  },
  {
    label: "Lines 4–6",
    text: "If the number we need is already in the notebook, we have our pair.",
    lines: [4, 6],
  },
];
