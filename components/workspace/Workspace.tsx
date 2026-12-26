"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { AUTO_DETECT, CodePanel } from "@/components/workspace/CodePanel";
import { ExplainControls } from "@/components/workspace/ExplainControls";
import { HistoryPanel } from "@/components/workspace/HistoryPanel";
import { HistorySidebar } from "@/components/workspace/HistorySidebar";
import { ResultsPanel } from "@/components/workspace/ResultsPanel";
import { useExplain } from "@/hooks/useExplain";
import { useHistory } from "@/hooks/useHistory";
import { detectLanguage } from "@/lib/detect-language";
import { examples, type CodeExample } from "@/lib/examples";
import { MAX_CODE_LENGTH } from "@/lib/explain-options";
import { addToHistory } from "@/lib/history";
import { languages } from "@/lib/languages";
import { UNDO_DURATION_MS } from "@/lib/toast";
import { cn } from "@/lib/utils";
import type {
  ExplainRequest,
  HistoryEntry,
  Level,
  Mode,
} from "@/types/explain";

const HISTORY_ID = "history";

/**
 * Owns the tool's state and wires the three panels together. The panels only
 * receive props, so all the behaviour can be followed from this one file.
 */
export function Workspace() {
  const [code, setCode] = useState("");
  const [languageChoice, setLanguageChoice] = useState(AUTO_DETECT);
  const [mode, setMode] = useState<Mode>("explain");
  const [level, setLevel] = useState<Level>("beginner");
  const [targetChoice, setTargetChoice] = useState("javascript");
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);
  const { state, start, stop, show } = useExplain();
  const entries = useHistory();
  const resultsRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement>(null);

  // These are calculated, not stored: keeping them in state would mean updating
  // them by hand whenever the code changes, and sooner or later forgetting to.
  const detected = useMemo(() => detectLanguage(code), [code]);
  const language = languageChoice === AUTO_DETECT ? detected : languageChoice;
  const targetOptions = languages.filter(({ id }) => id !== language);
  const targetLanguage =
    targetChoice === language ? targetOptions[0].id : targetChoice;
  const isRunning = state.status === "loading" || state.status === "streaming";

  async function run(request: ExplainRequest) {
    setActiveId(null);
    scrollToResults();
    const markdown = await start(request);
    // Only finished answers are worth keeping.
    if (markdown) setActiveId(addToHistory(request, markdown).createdAt);
  }

  function scrollToResults() {
    // On phones the results are below the fold, so bring them into view.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      resultsRef.current?.scrollIntoView({ block: "start" });
    }
  }

  /**
   * For buttons inside the results panel, such as "Try again". They disappear when
   * pressed, so move keyboard focus to the panel instead of losing it.
   */
  function runFromResults(request: ExplainRequest) {
    resultsRef.current?.focus({ preventScroll: true });
    void run(request);
  }

  function explain() {
    // The shared id stops repeated clicks from stacking up identical toasts.
    if (!code.trim()) {
      toast.error("Paste some code first.", { id: "validation" });
      return;
    }
    if (code.length > MAX_CODE_LENGTH) {
      const limit = MAX_CODE_LENGTH.toLocaleString("en");
      toast.error(`That’s too long. The limit is ${limit} characters.`, {
        id: "validation",
      });
      return;
    }
    void run({ code, language, level, mode, targetLanguage });
  }

  /** Swaps the editor's content, with a way back if that would lose work. */
  function replaceCode(next: string, nextChoice: string) {
    const canBeFoundAgain =
      !code.trim() ||
      code === next ||
      examples.some((example) => example.code === code) ||
      entries.some((entry) => entry.request.code === code.trimEnd());

    setCode(next);
    setLanguageChoice(nextChoice);
    if (canBeFoundAgain) return;
    toast("Editor replaced", {
      id: "editor",
      duration: UNDO_DURATION_MS,
      action: {
        label: "Undo",
        onClick: () => {
          setCode(code);
          setLanguageChoice(languageChoice);
        },
      },
    });
  }

  function loadExample(example: CodeExample) {
    replaceCode(example.code, AUTO_DETECT);
  }

  /** Puts everything back as it was when the answer was written. */
  function openEntry(entry: HistoryEntry) {
    const { request, markdown } = entry;
    const isDetected = detectLanguage(request.code) === request.language;
    replaceCode(
      request.code,
      isDetected ? AUTO_DETECT : (request.language ?? AUTO_DETECT),
    );
    setMode(request.mode);
    setLevel(request.level);
    if (request.mode === "convert") setTargetChoice(request.targetLanguage);
    show(request, markdown);
    setActiveId(entry.createdAt);
    resultsRef.current?.scrollTo({ top: 0 });

    // Below 1280px the history is a drawer covering the page, so get it out of the
    // way and hand keyboard focus to the answer.
    if (window.matchMedia("(max-width: 1279px)").matches) {
      returnFocusRef.current = resultsRef.current;
      setIsHistoryOpen(false);
      scrollToResults();
    }
  }

  function runExample(example: CodeExample) {
    loadExample(example);
    setMode(example.mode);
    // State updates only show up on the next render, so pass the values directly.
    runFromResults({
      code: example.code,
      language: detectLanguage(example.code),
      level,
      mode: example.mode,
      targetLanguage,
    });
  }

  function clearCode() {
    const previous = code;
    setCode("");
    toast("Editor cleared", {
      id: "editor",
      duration: UNDO_DURATION_MS,
      action: { label: "Undo", onClick: () => setCode(previous) },
    });
  }

  // An "effect event" always sees the latest state, so the listener below can be
  // attached once instead of being replaced on every keystroke.
  const onShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    // Monaco uses the same keys to insert a line, so stop it hearing about this.
    event.preventDefault();
    event.stopPropagation();
    if (!isRunning && !event.repeat) explain();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onShortcut(event);
    // `capture` makes this run before Monaco's own handler.
    window.addEventListener("keydown", listener, { capture: true });
    return () =>
      window.removeEventListener("keydown", listener, { capture: true });
  }, []);

  return (
    // Desktop: exactly fills the screen and each panel scrolls by itself.
    // Mobile: panels stack and the page scrolls normally.
    <div
      className={cn(
        "grid flex-1 grid-cols-1 gap-4 p-4 lg:h-[calc(100dvh-4rem)] lg:flex-none lg:grid-cols-2 lg:grid-rows-1",
        isHistoryOpen && "xl:grid-cols-[17rem_minmax(0,1fr)_minmax(0,1fr)]",
      )}
    >
      <HistorySidebar
        id={HISTORY_ID}
        open={isHistoryOpen}
        onOpenChange={setIsHistoryOpen}
        returnFocusRef={returnFocusRef}
      >
        <HistoryPanel
          entries={entries}
          activeId={activeId}
          onOpen={openEntry}
        />
      </HistorySidebar>
      <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
        <CodePanel
          code={code}
          onCodeChange={setCode}
          languageChoice={languageChoice}
          onLanguageChoiceChange={setLanguageChoice}
          language={language}
          onLoadExample={loadExample}
          onClear={clearCode}
          historyId={HISTORY_ID}
          isHistoryOpen={isHistoryOpen}
          onToggleHistory={(button) => {
            returnFocusRef.current = button;
            setIsHistoryOpen((open) => !open);
          }}
        />
        <ExplainControls
          mode={mode}
          onModeChange={setMode}
          level={level}
          onLevelChange={setLevel}
          targetLanguage={targetLanguage}
          targetOptions={targetOptions}
          onTargetLanguageChange={setTargetChoice}
          isRunning={isRunning}
          onExplain={explain}
          onStop={stop}
        />
      </div>
      <ResultsPanel
        ref={resultsRef}
        state={state}
        onRunExample={runExample}
        onRegenerate={runFromResults}
      />
    </div>
  );
}
