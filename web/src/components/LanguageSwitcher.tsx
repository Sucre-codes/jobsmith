import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { chooseLanguage } from "../i18n";
import { LANGUAGES } from "../languages";

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const current = i18n.resolvedLanguage ?? "en";

  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{t("nav.language")}</span>
      <Globe
        aria-hidden="true"
        className="pointer-events-none absolute start-2 h-4 w-4 text-muted"
      />
      <select
        value={current}
        onChange={(e) => void chooseLanguage(e.target.value)}
        className="cursor-pointer appearance-none rounded-lg bg-transparent py-2 pe-3 ps-8 text-sm text-soft hover:bg-sunken"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.name}
          </option>
        ))}
      </select>
    </label>
  );
}