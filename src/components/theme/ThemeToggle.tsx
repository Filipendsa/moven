"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

interface ThemeToggleProps {
  /** "surface" adapts to canvas/surface; "on-dark" fits dark headers like the main Navbar */
  tone?: "surface" | "on-dark";
  showLabel?: boolean;
  className?: string;
}

export function ThemeToggle({
  tone = "surface",
  showLabel = false,
  className = "",
}: ThemeToggleProps) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted && theme === "dark";

  const label = isDark ? "Mudar para tema claro" : "Mudar para tema escuro";
  const shortText = isDark ? "Escuro" : "Claro";

  const toneClasses =
    tone === "on-dark"
      ? "bg-white/10 text-[#F2F2F2] border-white/20 hover:bg-white/20"
      : "bg-surface text-ink border-line hover:border-line-strong hover:bg-surface-sunken";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
        showLabel ? "px-3.5" : "px-2.5"
      } ${toneClasses} ${className}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-moven-olive shrink-0" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
      {showLabel && <span>{shortText}</span>}
    </button>
  );
}
