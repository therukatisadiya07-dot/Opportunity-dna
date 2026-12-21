import { createContext, useContext, useEffect, useMemo, useState } from "react";

export const THEMES = [
  { id: "obsidian", name: "Midnight Obsidian", mode: "dark", swatch: "#080a0d", accent: "#38bdf8", desc: "Deep charcoal & cyan" },
  { id: "graphite", name: "Smoke Graphite", mode: "dark", swatch: "#141518", accent: "#93c5fd", desc: "Smoky layered slate" },
  { id: "arctic", name: "Arctic Light", mode: "light", swatch: "#f6f7f9", accent: "#1d4ed8", desc: "High-clarity daylight" },
  { id: "ocean", name: "Deep Ocean", mode: "dark", swatch: "#06111c", accent: "#2dd4bf", desc: "Navy & teal precision" },
  { id: "emerald", name: "Forest Emerald", mode: "dark", swatch: "#07100c", accent: "#34d399", desc: "Charcoal & muted pine" },
];

const STORAGE_KEY = "odna_theme";
const VALID = new Set(THEMES.map((t) => t.id));

function readInitialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && VALID.has(saved)) return saved;
    if (window.matchMedia?.("(prefers-color-scheme: light)").matches) return "arctic";
  } catch {
    /* ignore storage errors */
  }
  return "obsidian";
}

const ThemeContext = createContext({
  theme: "obsidian",
  setTheme: () => {},
  currentTheme: THEMES[0],
  isLight: false,
});

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readInitialTheme);

  const setTheme = (id) => {
    if (!VALID.has(id)) return;
    setThemeState(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme === "arctic" ? "light" : "dark";
  }, [theme]);

  const value = useMemo(() => {
    const currentTheme = THEMES.find((t) => t.id === theme) || THEMES[0];
    return { theme, setTheme, currentTheme, isLight: currentTheme.mode === "light" };
  }, [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
