"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Subscribes a component to a CSS media query.
 *
 * useSyncExternalStore is React's tool for reading state that lives outside
 * React. The third argument is the value used on the server and during
 * hydration: the server can't know the visitor's settings, so both start from
 * `false` and React then re-renders with the real answer. That is what prevents
 * a hydration mismatch.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
