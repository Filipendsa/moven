"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  ReactNode,
} from "react";
import { MOVEN_THEME_STORAGE_KEY } from "./ThemeBootstrap";

export type MovenTheme = "light" | "dark";

interface ThemeContextValue {
  theme: MovenTheme;
  mounted: boolean;
  setTheme: (theme: MovenTheme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  mounted: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function readStoredTheme(): MovenTheme {
  try {
    const stored = window.localStorage.getItem(MOVEN_THEME_STORAGE_KEY);
    if (stored === "dark" || stored === "light") {
      return stored;
    }
  } catch {
    // Fallback to light when storage is unavailable
  }
  return "light";
}

function applyThemeToDom(theme: MovenTheme) {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = theme;
  }
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== MOVEN_THEME_STORAGE_KEY) return;
    applyThemeToDom(readStoredTheme());
    callback();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getClientSnapshot(): MovenTheme {
  return readStoredTheme();
}

function getServerSnapshot(): MovenTheme {
  return "light";
}

const subscribeEmpty = () => () => {};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const mounted = useSyncExternalStore(
    subscribeEmpty,
    () => true,
    () => false
  );

  const setTheme = useCallback((next: MovenTheme) => {
    applyThemeToDom(next);
    try {
      window.localStorage.setItem(MOVEN_THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
    emitChange();
  }, []);

  const toggleTheme = useCallback(() => {
    const current = readStoredTheme();
    const next: MovenTheme = current === "dark" ? "light" : "dark";
    setTheme(next);
  }, [setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, mounted, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
