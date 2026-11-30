import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { applyTheme, currentTheme, followDevice, type Theme } from "../theme";
import { useTranslation } from "react-i18next";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => currentTheme());
    const { t } = useTranslation();

  useEffect(() => followDevice(setTheme), []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    applyTheme(next, true);
    setTheme(next);
  }

  const Icon = theme === "dark" ? Sun : Moon;
    const label = theme === "dark" ? t("nav.toLight") : t("nav.toDark");
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="rounded-lg p-2 text-muted hover:bg-sunken hover:text-ink"
    >
      <Icon aria-hidden="true" className="h-5 w-5" />
    </button>
  );
}