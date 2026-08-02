import { create } from "zustand";

export type ThemeMode = "dark" | "light" | "contrast";

const STORAGE_KEY = "atlas-ops-theme";

function readInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "dark" || stored === "light" || stored === "contrast") return stored;
  const prefersLight = window.matchMedia?.("(prefers-color-scheme: light)").matches;
  return prefersLight ? "light" : "dark";
}

interface ThemeState {
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: readInitialTheme(),
  setTheme: (t) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, t);
      document.documentElement.dataset.theme = t;
    }
    set({ theme: t });
  },
}));

// Apply on module load so the very first paint already has the right theme.
if (typeof document !== "undefined") {
  document.documentElement.dataset.theme = useThemeStore.getState().theme;
}
