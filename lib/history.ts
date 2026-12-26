import { parseExplainRequest } from "@/lib/parse-request";
import type { ExplainRequest, HistoryEntry } from "@/types/explain";

const STORAGE_KEY = "lucid-history";
/** Browsers allow about 5 MB per site. This many entries stays well under 1 MB. */
const MAX_ENTRIES = 20;

/**
 * A small store around localStorage. The list is kept in memory as well, because
 * React needs to get the very same array back until something changes, and
 * parsing the JSON on every render would be slow.
 */
let entries: readonly HistoryEntry[] | null = null;
const listeners = new Set<() => void>();

export function getHistory(): readonly HistoryEntry[] {
  entries ??= load();
  return entries;
}

export function setHistory(next: readonly HistoryEntry[]) {
  entries = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage is full or blocked. The list still works until the tab is closed.
  }
  listeners.forEach((notify) => notify());
}

/** Puts a new answer first. Asking the same thing again replaces the old one. */
export function addToHistory(
  request: ExplainRequest,
  markdown: string,
): HistoryEntry {
  const entry = { createdAt: Date.now(), request, markdown };
  const others = getHistory().filter((old) => !isSame(old.request, request));
  setHistory([entry, ...others].slice(0, MAX_ENTRIES));
  return entry;
}

export function subscribeToHistory(onChange: () => void) {
  // "storage" only fires in other tabs, which keeps two open tabs in step.
  const onStorage = (event: StorageEvent) => {
    // The key is null when everything was cleared at once.
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    entries = null;
    onChange();
  };
  listeners.add(onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function load(): readonly HistoryEntry[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "[]",
    );
    return Array.isArray(saved) ? saved.flatMap(parseEntry) : [];
  } catch {
    return [];
  }
}

/**
 * Stored data may be damaged, or written by an older version of the app, so it
 * gets the same checks as a request to the API. Returns an empty list to skip a
 * bad entry, which flatMap then drops.
 */
function parseEntry(value: unknown): HistoryEntry[] {
  if (typeof value !== "object" || value === null) return [];
  const { createdAt, request, markdown } = value as Partial<
    Record<keyof HistoryEntry, unknown>
  >;
  const parsed = parseExplainRequest(request);
  if (
    typeof createdAt !== "number" ||
    // JavaScript dates stop here. Beyond it, formatting the date would throw.
    Math.abs(createdAt) > 8.64e15 ||
    typeof markdown !== "string" ||
    !parsed.ok
  ) {
    return [];
  }
  return [{ createdAt, request: parsed.request, markdown }];
}

function isSame(a: ExplainRequest, b: ExplainRequest): boolean {
  return (
    a.code.trimEnd() === b.code.trimEnd() &&
    a.language === b.language &&
    a.mode === b.mode &&
    a.level === b.level &&
    // The target only matters when converting.
    (a.mode !== "convert" || a.targetLanguage === b.targetLanguage)
  );
}
