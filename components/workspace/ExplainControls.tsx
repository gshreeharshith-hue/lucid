"use client";

import { Sparkles, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SegmentedControl } from "@/components/workspace/SegmentedControl";
import { useIsMac } from "@/hooks/useIsMac";
import { levels, modes } from "@/lib/explain-options";
import type { Language } from "@/lib/languages";
import type { Level, Mode } from "@/types/explain";

interface ExplainControlsProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  level: Level;
  onLevelChange: (level: Level) => void;
  targetLanguage: string;
  targetOptions: readonly Language[];
  onTargetLanguageChange: (id: string) => void;
  isRunning: boolean;
  onExplain: () => void;
  onStop: () => void;
}

export function ExplainControls({
  mode,
  onModeChange,
  level,
  onLevelChange,
  targetLanguage,
  targetOptions,
  onTargetLanguageChange,
  isRunning,
  onExplain,
  onStop,
}: ExplainControlsProps) {
  const isMac = useIsMac();

  return (
    <section
      aria-label="Explanation settings"
      className="flex shrink-0 flex-col gap-4 rounded-xl border p-4 glass"
    >
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          label="What to do"
          options={modes}
          value={mode}
          onChange={onModeChange}
        />
        {mode === "convert" && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            to
            <Select
              value={targetLanguage}
              onValueChange={onTargetLanguageChange}
            >
              <SelectTrigger
                aria-label="Convert to"
                className="text-foreground"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {targetOptions.map(({ id, label }) => (
                  <SelectItem key={id} value={id}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          label="Explanation level"
          options={levels}
          value={level}
          onChange={onLevelChange}
        />
        {isRunning ? (
          <Button
            variant="outline"
            onClick={onStop}
            className="w-full sm:w-auto sm:min-w-40"
          >
            <Square data-icon="inline-start" className="fill-current" /> Stop
          </Button>
        ) : (
          <Button
            variant="brand"
            onClick={onExplain}
            aria-keyshortcuts="Control+Enter Meta+Enter"
            className="w-full sm:w-auto sm:min-w-40"
          >
            <Sparkles data-icon="inline-start" /> Explain
            <kbd
              aria-hidden="true"
              className="ml-1 hidden rounded-sm bg-white/15 px-1.5 py-0.5 font-sans text-xs lg:inline"
            >
              {isMac ? "⌘ ↵" : "Ctrl ↵"}
            </kbd>
          </Button>
        )}
      </div>
    </section>
  );
}
