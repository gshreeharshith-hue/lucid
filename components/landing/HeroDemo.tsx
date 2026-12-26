"use client";

import { useInView } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  demoLines,
  demoNotes,
  keystrokes,
  type DemoLine,
  type TokenKind,
} from "@/components/landing/demo-script";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

const tokenColors: Record<TokenKind, string> = {
  keyword: "text-link",
  function: "text-syntax-function",
  plain: "text-foreground",
  muted: "text-muted-foreground",
};

/**
 * A fake editor that types a snippet while its explanation appears beside it.
 *
 * The only state is `step`, the number of keystrokes so far. Everything else
 * (visible text, caret, which notes show) is calculated from it, so the two
 * panels can never drift out of sync.
 *
 * It plays once and then offers a replay, rather than looping: endless motion
 * beside a headline is distracting, and WCAG asks for a way to stop it.
 */
export function HeroDemo() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [step, setStep] = useState(0);

  // Each keystroke schedules the next one. The cleanup cancels a pending timer
  // when the visitor replays or leaves the page.
  useEffect(() => {
    if (!inView || reducedMotion || step >= keystrokes.length) return;
    const timer = setTimeout(
      () => setStep((current) => current + 1),
      keystrokes[step].delayMs,
    );
    return () => clearTimeout(timer);
  }, [inView, reducedMotion, step]);

  // With reduced motion, skip straight to the finished state.
  const finished = reducedMotion || step >= keystrokes.length;
  const visible = finished
    ? demoLines[demoLines.length - 1].end
    : step === 0
      ? 0
      : keystrokes[step - 1].visible;

  // The caret sits on the first line that isn't fully behind us.
  const caretLine = demoLines.findIndex((line) => visible <= line.end);
  const isTyped = (lineNumber: number) =>
    visible >= demoLines[lineNumber - 1].end;
  const activeNote = finished
    ? undefined
    : demoNotes.findLast((note) => isTyped(note.lines[1]));

  return (
    <figure
      ref={ref}
      className="w-full overflow-hidden rounded-xl border text-left shadow-2xl shadow-brand-violet/10 glass"
    >
      {/* Screen readers get this summary instead of text that keeps changing. */}
      <figcaption className="sr-only">
        Demo: Lucid explains a Python function called two_sum. It summarises
        what the function does, explains the key lines in beginner-friendly
        language, and reports O(n) time and O(n) space.
      </figcaption>

      <div className="flex h-12 items-center justify-between border-b pr-2 pl-5">
        <span
          aria-hidden="true"
          className="font-mono text-xs text-muted-foreground"
        >
          two_sum.py
        </span>
        {!reducedMotion && (
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => setStep(0)}
          >
            <RotateCcw data-icon="inline-start" /> Replay demo
          </Button>
        )}
      </div>

      <div aria-hidden="true" className="grid lg:grid-cols-[1.15fr_1fr]">
        <pre className="overflow-x-auto py-5 font-mono text-xs leading-7 sm:text-sm sm:leading-8">
          {demoLines.map((line, index) => {
            const number = index + 1;
            const highlighted =
              activeNote !== undefined &&
              number >= activeNote.lines[0] &&
              number <= activeNote.lines[1];

            return (
              <CodeLine
                key={number}
                line={line}
                number={number}
                visible={visible}
                highlighted={highlighted}
                hasCaret={!finished && index === caretLine}
              />
            );
          })}
        </pre>

        {/* Notes are always in the layout and only fade in, so the card keeps
            its height and nothing below it jumps. */}
        <div className="flex flex-col gap-5 border-t p-5 sm:p-6 lg:border-t-0 lg:border-l">
          {demoNotes.map((note) => (
            <div key={note.label} className={fadeIn(isTyped(note.lines[1]))}>
              <p className="text-xs font-medium text-link">{note.label}</p>
              <p className="mt-1 text-sm leading-relaxed">{note.text}</p>
            </div>
          ))}
          <div className={cn("mt-auto flex gap-2 pt-1", fadeIn(finished))}>
            <Badge label="Time" value="O(n)" />
            <Badge label="Space" value="O(n)" />
          </div>
        </div>
      </div>
    </figure>
  );
}

interface CodeLineProps {
  line: DemoLine;
  number: number;
  visible: number;
  highlighted: boolean;
  hasCaret: boolean;
}

function CodeLine({
  line,
  number,
  visible,
  highlighted,
  hasCaret,
}: CodeLineProps) {
  return (
    <div
      className={cn(
        "flex border-l-2 border-transparent pr-5 transition-colors duration-500",
        highlighted && "border-brand-violet bg-brand-violet/10",
      )}
    >
      <span className="w-10 shrink-0 pr-4 text-right text-muted-foreground/60 select-none">
        {number}
      </span>
      <code>
        {line.tokens.map((token) => (
          <span key={token.start} className={tokenColors[token.kind]}>
            {token.text.slice(0, Math.max(0, visible - token.start))}
          </span>
        ))}
        {hasCaret && (
          <span className="ml-px inline-block h-[1.2em] w-0.5 animate-caret bg-brand-cyan align-text-bottom" />
        )}
      </code>
    </div>
  );
}

function fadeIn(shown: boolean): string {
  return cn(
    "transition-all duration-500 ease-out",
    shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
  );
}

function Badge({ label, value }: { label: string; value: string }) {
  return (
    <span className="rounded-md border border-success/25 bg-success/10 px-2.5 py-1 text-xs text-muted-foreground">
      {label} <span className="ml-1 font-mono text-success">{value}</span>
    </span>
  );
}
