"use client";

import { Download, RotateCw } from "lucide-react";
import type { Ref } from "react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/workspace/CopyButton";
import { EmptyState } from "@/components/workspace/EmptyState";
import { LoadingState } from "@/components/workspace/LoadingState";
import { Markdown } from "@/components/workspace/Markdown";
import {
  DemoLimit,
  FailedState,
  IncompleteNotice,
} from "@/components/workspace/ResultProblem";
import type { ExplainState } from "@/hooks/useExplain";
import { describeRequest } from "@/lib/describe-request";
import type { CodeExample } from "@/lib/examples";
import { cn } from "@/lib/utils";
import type { ExplainRequest } from "@/types/explain";

interface ResultsPanelProps {
  /** Points at the scrolling area, to scroll it into view or focus it. */
  ref: Ref<HTMLDivElement>;
  state: ExplainState;
  onRunExample: (example: CodeExample) => void;
  onRegenerate: (request: ExplainRequest) => void;
}

export function ResultsPanel({
  ref,
  state,
  onRunExample,
  onRegenerate,
}: ResultsPanelProps) {
  return (
    // On phones it's always about a screen tall. Otherwise the page would be too
    // short to scroll the panel up to the header when a result starts.
    <section
      aria-labelledby="results-title"
      className="flex min-h-[calc(100dvh-6rem)] flex-col overflow-hidden rounded-xl border glass lg:min-h-0"
    >
      <div className="flex h-14 shrink-0 items-center gap-3 border-b pr-3 pl-5">
        <h2 id="results-title" className="text-sm font-medium">
          Explanation
        </h2>
        {state.status !== "idle" && (
          <>
            <p className="truncate text-xs text-muted-foreground">
              {describeRequest(state.request)}
            </p>
            {state.status !== "failed" && (
              <ResultActions
                markdown={state.markdown}
                request={state.request}
                isDone={state.status === "done"}
                onRegenerate={onRegenerate}
              />
            )}
          </>
        )}
      </div>

      {/* Announces progress once per stage. Making the text itself a live region
          would have a screen reader interrupt itself on every word. */}
      <p role="status" className="sr-only">
        {state.status === "loading" && "Generating explanation"}
        {state.status === "done" && !state.notice && "Explanation ready"}
      </p>

      <div
        ref={ref}
        // Focusable so the panel can be scrolled from the keyboard.
        tabIndex={0}
        role="group"
        aria-label="Explanation text"
        aria-busy={state.status === "loading" || state.status === "streaming"}
        className="min-h-0 flex-1 scroll-mt-28 overflow-y-auto p-5 text-[0.9375rem] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:p-6"
      >
        {state.status === "idle" ? (
          <EmptyState onRunExample={onRunExample} />
        ) : state.status === "loading" ? (
          <LoadingState />
        ) : state.status === "failed" && state.isDemoLimit ? (
          <DemoLimit message={state.message} onRunExample={onRunExample} />
        ) : state.status === "failed" ? (
          <FailedState
            message={state.message}
            onRetry={() => onRegenerate(state.request)}
          />
        ) : (
          <div className="animate-in duration-500 fade-in slide-in-from-bottom-2">
            <div className={cn(state.status === "streaming" && "typing-caret")}>
              <Markdown text={state.markdown} />
            </div>
            {state.status === "done" && state.notice && (
              <IncompleteNotice
                message={state.notice}
                onRetry={() => onRegenerate(state.request)}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

interface ResultActionsProps {
  markdown: string;
  request: ExplainRequest;
  isDone: boolean;
  onRegenerate: (request: ExplainRequest) => void;
}

function ResultActions({
  markdown,
  request,
  isDone,
  onRegenerate,
}: ResultActionsProps) {
  return (
    <div className="ml-auto flex shrink-0 items-center gap-1">
      <CopyButton text={markdown} label="Copy explanation" disabled={!isDone} />
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={!isDone}
        onClick={() => downloadMarkdown(markdown, request)}
        aria-label="Download as Markdown"
        title="Download as Markdown"
      >
        <Download />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={!isDone}
        onClick={() => onRegenerate(request)}
        aria-label="Regenerate"
        title="Regenerate"
      >
        <RotateCw />
      </Button>
    </div>
  );
}

function downloadMarkdown(markdown: string, request: ExplainRequest) {
  // The browser only downloads from a URL, so wrap the text in a temporary one
  // and release it afterwards to free the memory.
  const url = URL.createObjectURL(
    new Blob([markdown], { type: "text/markdown" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = ["lucid", request.mode, request.language]
    .filter(Boolean)
    .join("-")
    .concat(".md");
  link.click();
  URL.revokeObjectURL(url);
}
