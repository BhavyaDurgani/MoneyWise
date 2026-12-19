"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to Modern Treasury light theme" : "Switch to Carbon & Brass dark theme"}
      title={isDark ? "Switch to Light · Treasury" : "Switch to Dark · Carbon"}
      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-card-elevated)] px-2.5 py-1.5 text-[11px] font-mono-num text-[var(--mw-text-soft)] hover:text-[var(--mw-text)] hover:border-[var(--mw-growth)] transition-colors cursor-pointer"
    >
      {isDark ? (
        <Sun className="h-3.5 w-3.5 text-[var(--mw-pulse)]" />
      ) : (
        <Moon className="h-3.5 w-3.5 text-[var(--mw-focal)]" />
      )}
      {!compact && (
        <span className="uppercase tracking-wider text-[10px]">
          {isDark ? "Light" : "Dark"}
        </span>
      )}
    </button>
  );
}
