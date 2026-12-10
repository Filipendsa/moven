import { ButtonHTMLAttributes, forwardRef } from "react";
import { Loader2 } from "lucide-react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "tertiary"
  | "outline"
  | "destructive";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-moven-primary text-moven-light hover:bg-moven-primary-hover dark:bg-moven-olive dark:text-[#0B2422] dark:hover:bg-[#9fb86b] shadow-sm",
  secondary:
    "bg-moven-secondary text-moven-light hover:bg-moven-secondary-hover dark:bg-moven-blue dark:text-[#0B2422] dark:hover:bg-[#76add0] shadow-sm",
  tertiary:
    "bg-surface-sunken text-ink hover:bg-line dark:hover:bg-surface-raised",
  outline:
    "bg-transparent text-ink border border-line-strong hover:bg-surface-sunken",
  destructive:
    "bg-status-danger text-white hover:opacity-90 shadow-sm",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[40px] px-3.5 py-2 text-xs rounded-xl",
  md: "min-h-[44px] px-5 py-2.5 text-sm rounded-xl",
  lg: "min-h-[48px] px-6 py-3 text-base rounded-2xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      className = "",
      children,
      type = "button",
      ...props
    },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
