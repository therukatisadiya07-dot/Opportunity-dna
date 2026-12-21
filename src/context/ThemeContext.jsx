import { createContext, useContext, useEffect, useMemo, useState } from "react";

export const THEMES = [
  { id: "obsidian", name: "Midnight Obsidian", mode: "dark", swatch: "#080a0d", card: "#151a23", accent: "#38bdf8", desc: "Charcoal & cyan" },
  { id: "graphite", name: "Smoke Graphite", mode: "dark", swatch: "#141518", card: "#262a31", accent: "#93c5fd", desc: "Smoky slate" },
  { id: "arctic", name: "Arctic Light", mode: "light", swatch: "#f6f7f9", card: "#ffffff", accent: "#1d4ed8", desc: "Daylight cobalt" },
  { id: "ocean", name: "Deep Ocean", mode: "dark", swatch: "#06111c", card: "#112940", accent: "#2dd4bf", desc: "Navy & teal" },
  { id: "emerald", name: "Forest Emerald", mode: "dark", swatch: "#07100c", card: "#152820", accent: "#34d399", desc: "Pine & emerald" },
  { id: "sand", name: "Warm Sand", mode: "light", swatch: "#f7f3ed", card: "#fffdf9", accent: "#c2410c", desc: "Ivory & terracotta" },
  { id: "frost", name: "Nordic Frost", mode: "dark", swatch: "#0d121a", card: "#17202e", accent: "#7dd3fc", desc: "Polar blue-slate" },
  { id: "rose", name: "Paper Rose", mode: "light", swatch: "#faf5f7", card: "#ffffff", accent: "#be123c", desc: "Alabaster & rose" },
  { id: "amber", name: "Solar Amber", mode: "dark", swatch: "#0f0c09", card: "#1e1813", accent: "#f59e0b", desc: "Espresso & gold" },
  { id: "mint", name: "Slate Mint", mode: "light", swatch: "#f2f7f5", card: "#ffffff", accent: "#0f766e", desc: "Porcelain & teal" },
  { id: "indigo", name: "Midnight Indigo", mode: "dark", swatch: "#0a0c18", card: "#14182b", accent: "#818cf8", desc: "Velvet navy & iris" },
  { id: "lavender", name: "Soft Lavender", mode: "light", swatch: "#f6f5fb", card: "#ffffff", accent: "#6d28d9", desc: "Cloud & royal violet" },
  { id: "crimson", name: "Carbon Crimson", mode: "dark", swatch: "#100b0c", card: "#1e1517", accent: "#f43f5e", desc: "Onyx & scarlet" },
  { id: "sage", name: "Warm Sage", mode: "light", swatch: "#f4f6f2", card: "#fcfdfb", accent: "#3f6212", desc: "Linen & olive sage" },
];

const STORAGE_KEY = "odna_theme";
const VALID = new Set(THEMES.map((t) => t.id));
const LIGHT_THEMES = new Set(THEMES.filter((t) => t.mode === "light").map((t) => t.id));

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
    const isLight = LIGHT_THEMES.has(theme);
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-mode", isLight ? "light" : "dark");
    document.documentElement.style.colorScheme = isLight ? "light" : "dark";
  }, [theme]);

  const value = useMemo(() => {
    const currentTheme = THEMES.find((t) => t.id === theme) || THEMES[0];
    return { theme, setTheme, currentTheme, isLight: currentTheme.mode === "light" };
  }, [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
