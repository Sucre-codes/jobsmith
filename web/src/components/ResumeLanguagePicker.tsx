import { useTranslation } from "react-i18next";
import { RESUME_LANGS, isResumeLang, type ResumeLang } from "@jobsmith/shared";
import LanguageSelect from "./LanguageSelect";

type Props = {
  value: ResumeLang;
  detected: string;
  onChange: (lang: ResumeLang) => void;
};

function displayName(code: string, ui: string): string {
  try {
    return new Intl.DisplayNames([ui], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export default function ResumeLanguagePicker({ value, detected, onChange }: Props) {
  const { t, i18n } = useTranslation("form");
  const ui = i18n.resolvedLanguage ?? "en";
  const known = detected !== "und";
  const language = known ? displayName(detected, ui) : "";

  const note = !known
    ? t("language.note")
    : isResumeLang(detected)
      ? t("language.detected", { language })
      : t("language.unsupported", { language });

  return (
    <div>
      <p className="mb-1 text-sm font-medium text-ink">{t("language.title")}</p>
      <LanguageSelect
        variant="field"
        label={t("language.title")}
        value={value}
        options={RESUME_LANGS}
        onChange={(code) => {
          if (isResumeLang(code)) onChange(code);
        }}
      />
      <p className="mt-2 text-xs text-muted">{note}</p>
    </div>
  );
}