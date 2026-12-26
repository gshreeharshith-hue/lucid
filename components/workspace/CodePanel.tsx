"use client";

import { ChevronDown, FileCode, History, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CodeEditor } from "@/components/workspace/CodeEditor";
import { examples, type CodeExample } from "@/lib/examples";
import { MAX_CODE_LENGTH } from "@/lib/explain-options";
import { getLanguageLabel, languages } from "@/lib/languages";
import { cn } from "@/lib/utils";

export const AUTO_DETECT = "auto";

interface CodePanelProps {
  code: string;
  onCodeChange: (code: string) => void;
  /** A language id, or AUTO_DETECT. */
  languageChoice: string;
  onLanguageChoiceChange: (choice: string) => void;
  /** The language in effect: the manual choice, else the detected one. */
  language: string | null;
  onLoadExample: (example: CodeExample) => void;
  onClear: () => void;
  /** Id of the element the history button opens. */
  historyId: string;
  isHistoryOpen: boolean;
  onToggleHistory: (button: HTMLButtonElement) => void;
}

export function CodePanel({
  code,
  onCodeChange,
  languageChoice,
  onLanguageChoiceChange,
  language,
  onLoadExample,
  onClear,
  historyId,
  isHistoryOpen,
  onToggleHistory,
}: CodePanelProps) {
  const isTooLong = code.length > MAX_CODE_LENGTH;
  const autoLabel = language
    ? `${getLanguageLabel(language)} (auto)`
    : "Auto-detect";

  return (
    <section
      aria-labelledby="code-title"
      className="flex h-[26rem] flex-col overflow-hidden rounded-xl border editor-glow glass lg:h-auto lg:min-h-0 lg:flex-1"
    >
      <h2 id="code-title" className="sr-only">
        Your code
      </h2>
      <div className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={(event) => onToggleHistory(event.currentTarget)}
          aria-label="History"
          title="History"
          aria-expanded={isHistoryOpen}
          // Only points at the sidebar while it exists.
          aria-controls={isHistoryOpen ? historyId : undefined}
        >
          <History />
        </Button>

        <Select value={languageChoice} onValueChange={onLanguageChoiceChange}>
          <SelectTrigger
            size="sm"
            aria-label="Code language"
            className="min-w-0"
          >
            {/* Written out so the closed dropdown can show what was detected. */}
            <SelectValue>
              {languageChoice === AUTO_DETECT
                ? autoLabel
                : getLanguageLabel(languageChoice)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={AUTO_DETECT}>Auto-detect</SelectItem>
            {languages.map(({ id, label }) => (
              <SelectItem key={id} value={id}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="ml-auto">
              {/* Small phones only have room for the icon. */}
              <FileCode aria-hidden="true" className="min-[375px]:hidden" />
              <span className="max-[374px]:sr-only">Examples</span>
              <ChevronDown data-icon="inline-end" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {examples.map((example) => (
              <DropdownMenuItem
                key={example.id}
                onSelect={() => onLoadExample(example)}
              >
                {example.title}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClear}
          disabled={!code}
          aria-label="Clear code"
        >
          <Trash2 />
        </Button>
      </div>

      <div className="min-h-0 flex-1">
        <CodeEditor
          value={code}
          onChange={onCodeChange}
          language={language ?? "plaintext"}
        />
      </div>

      <p
        className={cn(
          "shrink-0 border-t px-4 py-2 text-right text-xs text-muted-foreground tabular-nums",
          isTooLong && "text-destructive",
        )}
      >
        {code.length.toLocaleString("en")} /{" "}
        {MAX_CODE_LENGTH.toLocaleString("en")} characters
        {isTooLong && " (too long)"}
      </p>
    </section>
  );
}
