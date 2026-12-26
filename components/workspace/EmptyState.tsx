import { ArrowUpRight } from "lucide-react";

import { LogoMark } from "@/components/Logo";
import { examples, type CodeExample } from "@/lib/examples";

interface EmptyStateProps {
  onRunExample: (example: CodeExample) => void;
}

export function EmptyState({ onRunExample }: EmptyStateProps) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center py-6 text-center">
      <ClarityIllustration />
      <h3 className="mt-8 font-display text-3xl tracking-tight">
        Paste some code to begin
      </h3>
      <p className="mt-2 max-w-xs text-sm text-pretty text-muted-foreground">
        Your explanation will appear here. Or start with one of these:
      </p>
      <ExampleList onRunExample={onRunExample} />
    </div>
  );
}

/** The built-in examples as buttons. Pressing one runs it straight away. */
export function ExampleList({ onRunExample }: EmptyStateProps) {
  return (
    <ul className="mt-6 flex w-full max-w-sm flex-col gap-2">
      {examples.map((example) => (
        <li key={example.id}>
          <button
            type="button"
            onClick={() => onRunExample(example)}
            className="group flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border bg-background/40 px-4 py-2 text-left text-sm transition-colors outline-none hover:border-brand-violet/40 hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {example.prompt}
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Jumbled grey fragments go into the lens and come out as clear, bright lines. */
function ClarityIllustration() {
  return (
    <div aria-hidden="true" className="flex items-center gap-4">
      <div className="flex w-20 flex-col items-end gap-2 opacity-60">
        <span className="h-1.5 w-8 -rotate-12 rounded-full bg-muted-foreground/50" />
        <span className="mr-3 h-1.5 w-12 rotate-6 rounded-full bg-muted-foreground/50" />
        <span className="h-1.5 w-6 rotate-12 rounded-full bg-muted-foreground/50" />
        <span className="mr-2 h-1.5 w-10 -rotate-6 rounded-full bg-muted-foreground/50" />
      </div>
      <LogoMark className="size-16 drop-shadow-[0_0_24px_var(--glow)]" />
      <div className="flex w-20 flex-col gap-2.5">
        <span className="h-1.5 w-16 rounded-full bg-brand-violet" />
        <span className="h-1.5 w-20 rounded-full bg-brand-indigo" />
        <span className="h-1.5 w-12 rounded-full bg-brand-indigo" />
        <span className="h-1.5 w-16 rounded-full bg-brand-cyan" />
      </div>
    </div>
  );
}
