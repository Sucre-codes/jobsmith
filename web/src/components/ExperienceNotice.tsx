import { useTranslation } from "react-i18next";
import { experienceMonths, type ExperienceItem } from "@jobsmith/shared";

type Props = {
  items: ExperienceItem[];
  yearsRequired: number | null;
};

export default function ExperienceNotice({ items, yearsRequired }: Props) {
  const { t } = useTranslation("form");
  if (!yearsRequired) return null;

  const months = experienceMonths(items);
  const enough = months >= yearsRequired * 12;
  const y = Math.floor(months / 12);
  const m = months % 12;

  const parts: string[] = [];
  if (y > 0) parts.push(t("notice.years", { count: y }));
  if (m > 0 || y === 0) parts.push(t("notice.months", { count: m }));

  return (
    <div
      className={`rounded-lg p-3 text-sm ${
        enough ? "bg-ok/10 text-ok-text" : "bg-warn/10 text-warn-text"
      }`}
    >
      <p>
        {t("notice.asks", {
          asked: t("notice.askedYears", { count: yearsRequired }),
          total: parts.join(" "),
        })}
      </p>
      {!enough && <p className="mt-1">{t("notice.short")}</p>}
    </div>
  );
}