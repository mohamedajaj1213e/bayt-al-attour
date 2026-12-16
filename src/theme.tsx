import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { publicUrl } from "./format";

export type Theme = "day" | "night";

const KEY = "nokhba-theme";

function initialTheme(): Theme {
  const saved = localStorage.getItem(KEY);
  if (saved === "day" || saved === "night") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day";
}

const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>({
  theme: "day",
  toggle: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(KEY, theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "night" ? "#111111" : "#f7f2ec");
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (icon) icon.href = publicUrl(theme === "night" ? "logo-night.png" : "logo-day.png");
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggle: () => setTheme((value) => (value === "day" ? "night" : "day")) }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function Logo({ variant = "auto", className }: { variant?: "auto" | Theme; className?: string }) {
  const { theme } = useTheme();
  const mode = variant === "auto" ? theme : variant;
  return <img className={className} src={publicUrl(mode === "night" ? "logo-night.png" : "logo-day.png")} alt="نُخبة" />;
}
