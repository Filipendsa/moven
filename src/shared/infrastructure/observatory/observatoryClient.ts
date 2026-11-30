"use client";

const COLLECT_URL =
  process.env.NEXT_PUBLIC_OBSERVATORY_COLLECT_URL ||
  "https://yesode.com/api/observatory/collect";
const ENABLED = process.env.NEXT_PUBLIC_OBSERVATORY_ENABLED !== "false";
const TOKEN_STORAGE_KEY = "yesode_obs_ct_moven";

let pendingTokenReq: Promise<string | null> | null = null;
const recentErrors = new Map<string, number>();

function scheduleIdle(fn: () => void): void {
  if (typeof window === "undefined") return;
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void }).requestIdleCallback;
  if (typeof ric === "function") {
    ric(fn, { timeout: 1500 });
  } else {
    setTimeout(fn, 0);
  }
}

async function getCollectToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { token?: string; expiresAt?: number };
      if (parsed.token && typeof parsed.expiresAt === "number" && parsed.expiresAt - Date.now() > 60_000) {
        return parsed.token;
      }
    }
  } catch {
    // ignore storage errors
  }

  if (pendingTokenReq) return pendingTokenReq;

  pendingTokenReq = fetch(`${COLLECT_URL}?service=moven`, {
    method: "GET",
    credentials: "omit",
  })
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json()) as { token?: string; expiresAt?: number };
      if (!data?.token || !data?.expiresAt) return null;
      try {
        window.sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(data));
      } catch {
        // ignore storage quota errors
      }
      return data.token;
    })
    .catch(() => null)
    .finally(() => {
      pendingTokenReq = null;
    });

  return pendingTokenReq;
}

function isDuplicateError(key: string): boolean {
  const now = Date.now();
  const prev = recentErrors.get(key);
  if (prev && now - prev < 60_000) return true;
  if (recentErrors.size >= 20) {
    const firstKey = recentErrors.keys().next().value;
    if (firstKey) recentErrors.delete(firstKey);
  }
  recentErrors.set(key, now);
  return false;
}

export function sendMovenObservatoryBeacon(
  kind: "pageview" | "browser_error" | "ux_diagnostic",
  route: string,
  error?: {
    name?: string;
    message: string;
    stack?: string | null;
    severity?: "info" | "warning" | "error";
    meta?: Record<string, string | number | boolean | null>;
  }
): void {
  if (!ENABLED || typeof window === "undefined") return;
  if (kind !== "pageview" && error) {
    const errKey = `${error.name || "Error"}:${error.message.slice(0, 80)}:${route}`;
    if (isDuplicateError(errKey)) return;
  }

  scheduleIdle(() => {
    getCollectToken()
      .then((token) => {
        if (!token) return;
        const sanitizedError = error
          ? {
              ...error,
              stack: error.stack ? error.stack.slice(0, 1500) : null,
            }
          : undefined;
        const body = JSON.stringify({
          service: "moven",
          kind,
          route,
          token,
          referrer: document.referrer || null,
          environment: process.env.NODE_ENV === "production" ? "production" : "development",
          release: process.env.NEXT_PUBLIC_APP_VERSION || null,
          ...(sanitizedError ? { error: sanitizedError } : {}),
        });

        if (body.length > 5800) return;

        if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
          const blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
          if (navigator.sendBeacon(COLLECT_URL, blob)) return;
        }

        fetch(COLLECT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true,
          credentials: "omit",
        }).catch(() => {});
      })
      .catch(() => {});
  });
}
