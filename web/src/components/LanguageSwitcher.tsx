import { useTranslation } from "react-i18next";
import { chooseLanguage } from "../i18n";
import { LANGUAGES } from "../languages";
import LanguageSelect from "./LanguageSelect";

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  return (
    <LanguageSelect
      label={t("nav.language")}
      value={i18n.resolvedLanguage ?? "en"}
      options={LANGUAGES}
      onChange={(code) => void chooseLanguage(code)}
    />
  );
}