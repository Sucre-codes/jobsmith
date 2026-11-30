import { useId, useMemo } from "react";
import { useTranslation } from "react-i18next";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

const selectClass =
  "w-full rounded-lg bg-paper px-3 py-2.5 text-ink outline-none ring-1 ring-line focus:ring-ember disabled:opacity-40";

export default function MonthYearInput({ label, value, onChange, disabled }: Props) {
  const { t, i18n } = useTranslation("form");
  const id = useId();
  const [year = "", month = ""] = value.split("-");
  const lng = i18n.resolvedLanguage ?? "en";

  const months = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(lng, { month: "short" });
    return Array.from({ length: 12 }, (_, i) => {
      const name = fmt.format(new Date(2000, i, 1));
      return name.charAt(0).toLocaleUpperCase(lng) + name.slice(1);
    });
  }, [lng]);

  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: thisYear - 1969 }, (_, i) => String(thisYear - i));

  function update(nextYear: string, nextMonth: string) {
    onChange(nextYear || nextMonth ? `${nextYear}-${nextMonth}` : "");
  }

  return (
    <div>
      <p id={id} className="mb-1 text-sm font-medium text-ink">
        {label}
      </p>
      <div className="grid grid-cols-2 gap-2" role="group" aria-labelledby={id}>
        <select
          aria-label={t("common.monthOf", { label })}
          value={month}
          disabled={disabled}
          onChange={(e) => update(year, e.target.value)}
          className={selectClass}
        >
          <option value="">{t("common.month")}</option>
          {months.map((name, i) => (
            <option key={i} value={String(i + 1).padStart(2, "0")}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label={t("common.yearOf", { label })}
          value={year}
          disabled={disabled}
          onChange={(e) => update(e.target.value, month)}
          className={selectClass}
        >
          <option value="">{t("common.year")}</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}