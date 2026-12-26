"use client";

import { Toaster as Sonner } from "sonner";

import { useIsDark } from "@/hooks/useIsDark";

/** Toast container, restyled with our tokens. Trigger one with `toast(...)`. */
export function Toaster() {
  const isDark = useIsDark();

  return (
    <Sonner
      theme={isDark ? "dark" : "light"}
      // The top is clear on every screen size; the bottom has the Explain button.
      position="top-center"
      toastOptions={{
        style: {
          // An open drawer makes the rest of the page unclickable. Toasts can hold
          // an Undo button, so they have to keep working.
          pointerEvents: "auto",
          background: "var(--popover)",
          color: "var(--popover-foreground)",
          borderColor: "var(--border)",
          borderRadius: "var(--radius)",
          fontFamily: "inherit",
        },
      }}
    />
  );
}
