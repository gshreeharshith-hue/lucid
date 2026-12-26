"use client";

import { useSyncExternalStore } from "react";

import { getHistory, subscribeToHistory } from "@/lib/history";
import type { HistoryEntry } from "@/types/explain";

const EMPTY: readonly HistoryEntry[] = [];

/** The saved answers, newest first. Empty on the server, which can't see them. */
export function useHistory(): readonly HistoryEntry[] {
  return useSyncExternalStore(subscribeToHistory, getHistory, () => EMPTY);
}
