import { Trans, useTranslation } from "react-i18next";
import type { SavedApplication } from "../application";

type Props = {
  app: SavedApplication;
  onContinue: () => void;
  onNew: () => void;
};

export default function WelcomeBack({ app, onContinue, onNew }: Props) {
  const { t, i18n } = useTranslation("tool");
  const days = Math.floor((Date.now() - app.savedAt) / 86_400_000);
  const when = new Intl.RelativeTimeFormat(i18n.resolvedLanguage, { numeric: "auto" }).format(
    days === 0 ? 0 : -days,
    "day"
  );
  const { title, company } = app.analysis;
  const job = company ? t("welcome.jobAtCompany", { title, company }) : title;

  return (
    <div className="w-full max-w-xl rounded-2xl border border-line bg-surface p-5 shadow-lg sm:p-6">
      <h2 className="text-2xl font-semibold text-ink">{t("welcome.title")}</h2>
      <p className="mt-2 text-sm text-soft">
        <Trans
          t={t}
          i18nKey="welcome.body"
          values={{ job, when }}
          components={{ b: <span className="font-semibold text-ink" /> }}
        />
      </p>
      <p className="mt-1 text-xs text-muted">{t("welcome.saved")}</p>

      <div className="mt-5 flex flex-col gap-3">
        <button
          type="button"
          onClick={onContinue}
          className="rounded-xl bg-ember py-2.5 font-semibold text-white"
        >
          {t("welcome.continue")}
        </button>
        <button
          type="button"
          onClick={onNew}
          className="rounded-xl bg-sunken py-2.5 text-ink"
        >
          {t("welcome.another")}
        </button>
      </div>
    </div>
  );
}