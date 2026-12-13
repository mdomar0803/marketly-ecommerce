"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = "tanimshut-theme";
const VALID_THEMES: Theme[] = ["light", "dark", "system"];

const mediaQuery = () =>
  window.matchMedia("(prefers-color-scheme: dark)");

function readStoredTheme(): Theme {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return VALID_THEMES.includes(stored as Theme) ? (stored as Theme) : "system";
}

function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme === "system") {
    return mediaQuery().matches ? "dark" : "light";
  }
  return theme;
}

/* ------------------------------------------------------------------
 * External store: localStorage + OS preference.
 * useSyncExternalStore keeps React in sync without setState-in-effect.
 * ------------------------------------------------------------------ */

const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  const media = mediaQuery();
  media.addEventListener("change", emitChange);

  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", emitChange);
  };
}

function getSnapshot(): Theme {
  return readStoredTheme();
}

function getServerSnapshot(): Theme {
  return "system";
}

function getResolvedSnapshot(): ResolvedTheme {
  return resolveTheme(readStoredTheme());
}

function getResolvedServerSnapshot(): ResolvedTheme {
  return "light";
}

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const theme = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const resolvedTheme = useSyncExternalStore(
    subscribe,
    getResolvedSnapshot,
    getResolvedServerSnapshot,
  );

  // Reflect the resolved theme onto <html> so the .dark CSS variables apply.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", resolvedTheme === "dark");
    root.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  const setTheme = useCallback((next: Theme) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    emitChange();
  }, []);

  const toggleTheme = useCallback(() => {
    const current = resolveTheme(readStoredTheme());
    window.localStorage.setItem(
      STORAGE_KEY,
      current === "dark" ? "light" : "dark",
    );
    emitChange();
  }, []);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, toggleTheme }),
    [theme, resolvedTheme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
