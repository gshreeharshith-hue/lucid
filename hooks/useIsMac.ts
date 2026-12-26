"use client";

import { useSyncExternalStore } from "react";

// The platform never changes while the page is open, so nothing to subscribe to.
const subscribe = () => () => {};

/** Decides whether to show the shortcut as ⌘ or Ctrl. */
export function useIsMac(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => /mac|iphone|ipad/i.test(navigator.userAgent),
    () => false,
  );
}
