const KEY = "jobsmith:theme";

export type Theme = "light" | "dark";

const BAR: Record<Theme, string> = { light: "#fbf7f2", dark: "#17120e" };

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function applyTheme(theme: Theme, remember: boolean): void {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR[theme]);
  if (remember) {
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      // Storage can be blocked. The choice just won't be remembered.
    }
  }
}

function hasSaved(): boolean {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

export function followDevice(onChange: (theme: Theme) => void): () => void {
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  const handler = () => {
    if (hasSaved()) return;
    const theme: Theme = query.matches ? "dark" : "light";
    applyTheme(theme, false);
    onChange(theme);
  };
  query.addEventListener("change", handler);
  return () => query.removeEventListener("change", handler);
}