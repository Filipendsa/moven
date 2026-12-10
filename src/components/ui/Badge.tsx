import { HTMLAttributes } from "react";

export type BadgeVariant =
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  brand:
    "bg-moven-primary/10 text-moven-primary border-moven-primary/25 dark:bg-moven-olive/15 dark:text-moven-olive dark:border-moven-olive/30",
  success:
    "bg-status-success/12 text-status-success border-status-success/30",
  warning:
    "bg-status-warning/12 text-status-warning border-status-warning/30",
  danger:
    "bg-status-danger/12 text-status-danger border-status-danger/30",
  info:
    "bg-moven-secondary/12 text-moven-secondary border-moven-secondary/30 dark:bg-moven-blue/15 dark:text-moven-blue dark:border-moven-blue/30",
  neutral:
    "bg-surface-sunken text-ink-muted border-line",
};

export function Badge({
  variant = "neutral",
  className = "",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${BADGE_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
