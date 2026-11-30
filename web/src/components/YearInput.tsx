import { useId } from "react";
import { useTranslation } from "react-i18next";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export default function YearInput({ label, value, onChange }: Props) {
  const { t } = useTranslation("form");
  const id = useId();
  const top = new Date().getFullYear() + 6;
  const years = Array.from({ length: top - 1969 }, (_, i) => String(top - i));

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-paper px-3 py-2.5 text-ink outline-none ring-1 ring-line focus:ring-ember"
      >
        <option value="">{t("common.selectYear")}</option>
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}