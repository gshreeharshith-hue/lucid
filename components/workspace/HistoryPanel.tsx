"use client";

import { Trash2 } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { describeRequest } from "@/lib/describe-request";
import { setHistory } from "@/lib/history";
import { UNDO_DURATION_MS } from "@/lib/toast";
import { cn } from "@/lib/utils";
import type { HistoryEntry } from "@/types/explain";

const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
});

interface HistoryPanelProps {
  entries: readonly HistoryEntry[];
  /** The entry on screen, if any. */
  activeId: number | null;
  onOpen: (entry: HistoryEntry) => void;
}

export function HistoryPanel({ entries, activeId, onOpen }: HistoryPanelProps) {
  const listRef = useRef<HTMLDivElement>(null);

  /** Saves a shorter list, with a way back in case it was a mistake. */
  function remove(remaining: readonly HistoryEntry[], message: string) {
    setHistory(remaining);
    // The button just pressed is about to disappear. Without this, a keyboard
    // user would be sent back to the top of the page.
    listRef.current?.focus();
    toast(message, {
      id: "history",
      duration: UNDO_DURATION_MS,
      action: { label: "Undo", onClick: () => setHistory(entries) },
    });
  }

  return (
    <div
      ref={listRef}
      tabIndex={-1}
      role="group"
      aria-label="Saved explanations"
      className="flex min-h-0 flex-1 flex-col outline-none"
    >
      {entries.length === 0 ? (
        <p className="flex-1 p-5 text-sm text-pretty text-muted-foreground">
          Finished explanations are saved here, so you can come back to them.
        </p>
      ) : (
        <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
          {entries.map((entry) => {
            const isActive = entry.createdAt === activeId;
            const title = getTitle(entry.request.code);
            return (
              <li
                key={entry.createdAt}
                className={cn(
                  "group relative rounded-lg transition-colors hover:bg-accent",
                  isActive && "bg-brand-violet/15 hover:bg-brand-violet/15",
                )}
              >
                <button
                  type="button"
                  onClick={() => onOpen(entry)}
                  aria-current={isActive || undefined}
                  className="w-full rounded-lg py-2.5 pr-11 pl-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="block truncate font-mono text-[0.8125rem]">
                    {title}
                  </span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    {describeRequest(entry.request)}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {dateFormat.format(entry.createdAt)}
                  </span>
                </button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() =>
                    remove(
                      entries.filter((other) => other !== entry),
                      "Removed from history",
                    )
                  }
                  aria-label={`Remove ${title} from history`}
                  className="absolute top-2 right-2 text-muted-foreground"
                >
                  <Trash2 />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex min-h-12 shrink-0 items-center justify-between gap-2 border-t px-4 text-xs text-muted-foreground">
        Saved only in this browser
        {entries.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => remove([], "History cleared")}
            className="-mr-2"
          >
            Clear all
          </Button>
        )}
      </div>
    </div>
  );
}

/** The first line with something readable on it, which usually names the code. */
function getTitle(code: string): string {
  const lines = code.split("\n").map((line) => line.trim());
  return lines.find((line) => /\w/.test(line)) ?? lines[0];
}
