"use client";

import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { THEME_STORAGE_KEY } from "@/lib/theme";

/**
 * The `dark` class on <html> is the only theme state, so there is no React state
 * here on purpose. The server can't know a visitor's saved theme, so rendering
 * the icon from state would risk a hydration mismatch. Rendering both icons and
 * letting CSS show the right one avoids the problem entirely.
 */
function toggleTheme() {
  const isDark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
  } catch {
    // Storage can be blocked (private mode). The toggle still works this visit.
  }
}

export function ThemeToggle() {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label="Toggle light and dark theme"
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}
