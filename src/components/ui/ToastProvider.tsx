"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  ReactNode,
} from "react";
import { Check, Heart, Info, X } from "lucide-react";

type ToastVariant = "success" | "favorite" | "info";

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContextValue {
  showToast: (params: {
    message: string;
    variant?: ToastVariant;
    actionLabel?: string;
    onAction?: () => void;
  }) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({
      message,
      variant = "success",
      actionLabel,
      onAction,
    }: {
      message: string;
      variant?: ToastVariant;
      actionLabel?: string;
      onAction?: () => void;
    }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [
        ...prev.slice(-2),
        { id, message, variant, actionLabel, onAction },
      ]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2 w-full max-w-sm px-4 pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto w-full bg-moven-primary text-moven-light border border-moven-olive/40 rounded-full px-4 py-2.5 shadow-2xl flex items-center justify-between gap-3 animate-[movenToastIn_0.22s_ease-out]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.variant === "favorite" ? (
                <Heart className="w-4 h-4 fill-status-danger text-status-danger flex-shrink-0" />
              ) : toast.variant === "info" ? (
                <Info className="w-4 h-4 text-moven-olive flex-shrink-0" />
              ) : (
                <span className="w-5 h-5 rounded-full bg-moven-olive text-[#0B2422] flex items-center justify-center flex-shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
              )}
              <span className="text-xs sm:text-sm font-semibold truncate">
                {toast.message}
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    dismiss(toast.id);
                  }}
                  className="text-xs font-bold text-moven-olive hover:underline px-1.5 py-0.5"
                >
                  {toast.actionLabel}
                </button>
              )}
              <button
                type="button"
                aria-label="Close notification"
                onClick={() => dismiss(toast.id)}
                className="text-moven-light/80 hover:text-white p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: () => {},
    };
  }
  return ctx;
}
