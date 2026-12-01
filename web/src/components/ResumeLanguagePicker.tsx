import { useTranslation } from "react-i18next";
import { RESUME_LANGS, isResumeLang, type ResumeLang } from "@jobsmith/shared";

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
      <label htmlFor="resume-language" className="mb-1 block text-sm font-medium text-ink">
        {t("language.title")}
      </label>
      <select
        id="resume-language"
        value={value}
        onChange={(e) => {
          if (isResumeLang(e.target.value)) onChange(e.target.value);
        }}
        className="w-full rounded-lg bg-paper px-3 py-2.5 text-ink outline-none ring-1 ring-line focus:ring-ember"
      >
        {RESUME_LANGS.map((l) => (
          <option key={l.code} value={l.code}>
            {l.name}
          </option>
        ))}
      </select>
      <p className="mt-2 text-xs text-muted">{note}</p>
    </div>
  );
}