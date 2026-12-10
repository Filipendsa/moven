"use client";

import React from "react";

interface ActionIconTooltipProps {
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "emerald" | "amber" | "purple" | "neutral";
}

const VARIANT_CLASSES: Record<
  NonNullable<ActionIconTooltipProps["variant"]>,
  string
> = {
  emerald:
    "bg-status-success/15 text-status-success hover:bg-status-success/25 border border-status-success/30",
  amber:
    "bg-status-warning/15 text-status-warning hover:bg-status-warning/25 border border-status-warning/30",
  purple:
    "bg-moven-secondary/15 text-moven-secondary dark:text-moven-blue hover:bg-moven-secondary/25 border border-moven-secondary/30",
  neutral:
    "bg-surface-sunken text-ink hover:bg-line border border-line",
};

export default function ActionIconTooltip({
  label,
  icon,
  onClick,
  href,
  variant = "neutral",
}: ActionIconTooltipProps) {
  const triggerClass = `w-9 h-9 rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer ${VARIANT_CLASSES[variant]}`;

  return (
    <div className="relative group inline-flex">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className={triggerClass}
        >
          {icon}
        </a>
      ) : (
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className={triggerClass}
        >
          {icon}
        </button>
      )}

      <span
        role="tooltip"
        className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg bg-moven-primary text-moven-light border border-moven-olive/40 text-[11px] font-medium whitespace-nowrap shadow-xl z-40"
      >
        {label}
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-moven-primary" />
      </span>
    </div>
  );
}
