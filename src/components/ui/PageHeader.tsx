import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  backHref?: string;
  backLabel?: string;
  actions?: ReactNode;
  showThemeToggle?: boolean;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  backHref,
  backLabel = "Voltar",
  actions,
  showThemeToggle = false,
  className = "",
}: PageHeaderProps) {
  return (
    <header className={`flex flex-col gap-3 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        {backHref ? (
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-semibold text-ink-secondary hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2">
          {actions}
          {showThemeToggle && <ThemeToggle />}
        </div>
      </div>

      <div className="space-y-1.5">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-moven-olive-strong dark:text-moven-olive">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm sm:text-base text-ink-muted max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
}
