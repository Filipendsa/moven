import { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

export type AlertVariant = "info" | "success" | "warning" | "danger";

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

const ALERT_STYLES: Record<AlertVariant, string> = {
  info: "bg-moven-secondary/8 border-moven-secondary/25 text-ink dark:bg-moven-blue/10 dark:border-moven-blue/30",
  success:
    "bg-status-success/10 border-status-success/30 text-ink",
  warning:
    "bg-status-warning/10 border-status-warning/30 text-ink",
  danger:
    "bg-status-danger/10 border-status-danger/30 text-ink",
};

const ALERT_ICONS: Record<AlertVariant, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
};

const ICON_COLORS: Record<AlertVariant, string> = {
  info: "text-moven-secondary dark:text-moven-blue",
  success: "text-status-success",
  warning: "text-status-warning",
  danger: "text-status-danger",
};

export function Alert({
  variant = "info",
  title,
  children,
  className = "",
}: AlertProps) {
  const Icon = ALERT_ICONS[variant];

  return (
    <div
      role={variant === "danger" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${ALERT_STYLES[variant]} ${className}`}
    >
      <Icon
        className={`w-5 h-5 shrink-0 mt-0.5 ${ICON_COLORS[variant]}`}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-semibold text-ink">{title}</p>}
        <div className="text-ink-secondary leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
