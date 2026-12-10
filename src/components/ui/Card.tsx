import { HTMLAttributes } from "react";

export type CardTone = "surface" | "raised" | "sunken";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
}

const TONE_CLASSES: Record<CardTone, string> = {
  surface: "bg-surface border border-line",
  raised: "bg-surface-raised border border-line shadow-sm",
  sunken: "bg-surface-sunken border border-line",
};

export function Card({
  tone = "surface",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl transition-colors ${TONE_CLASSES[tone]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
