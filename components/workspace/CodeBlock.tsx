"use client";

import { useEffect, useMemo, useState } from "react";

import { CopyButton } from "@/components/workspace/CopyButton";
import type { Tokenize } from "@/lib/highlighter";
import { getLanguageLabel, languages } from "@/lib/languages";

interface CodeBlockProps {
  code: string;
  language: string;
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const tokenize = useTokenizer(language);
  const lines = useMemo(() => tokenize?.(code), [tokenize, code]);
  const isKnown = languages.some(({ id }) => id === language);

  return (
    <div className="my-4 overflow-hidden rounded-lg border bg-background/60">
      <div className="flex h-10 items-center justify-between border-b pr-1 pl-4 text-xs text-muted-foreground">
        {isKnown ? getLanguageLabel(language) : "Code"}
        <CopyButton text={code} label="Copy code" />
      </div>
      <pre
        // Focusable so keyboard users can scroll long lines sideways.
        tabIndex={0}
        role="group"
        aria-label="Code"
        className="overflow-x-auto p-4 font-mono text-[0.8125rem] leading-6 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      >
        <code>
          {/* Plain text until the highlighter is ready, so code is never hidden. */}
          {lines
            ? lines.map((line, lineIndex) => (
                <span key={lineIndex}>
                  {line.map((token, tokenIndex) => (
                    <span key={tokenIndex} style={{ color: token.color }}>
                      {token.content}
                    </span>
                  ))}
                  {"\n"}
                </span>
              ))
            : code}
        </code>
      </pre>
    </div>
  );
}

/** Loads Shiki on first use, keeping it out of the page's initial download. */
function useTokenizer(language: string): Tokenize | null {
  const [loaded, setLoaded] = useState<{
    language: string;
    tokenize: Tokenize | null;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    import("@/lib/highlighter")
      .then(({ loadTokenizer }) => loadTokenizer(language))
      .then((tokenize) => {
        if (!cancelled) setLoaded({ language, tokenize });
      })
      .catch(() => {
        // Highlighting is a nice-to-have: on failure, plain code stays visible.
      });
    return () => {
      cancelled = true;
    };
  }, [language]);

  // Ignore a tokenizer that belongs to a previous language.
  return loaded?.language === language ? loaded.tokenize : null;
}
