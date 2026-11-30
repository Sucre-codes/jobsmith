import { useTranslation } from "react-i18next";
import { emptyExperience, type ExperienceItem } from "@jobsmith/shared";
import MonthYearInput from "./MonthYearInput";
import RepeatableGroup from "./RepeatableGroup";
import TextField from "./TextField";

type Props = {
  items: ExperienceItem[];
  onChange: (items: ExperienceItem[]) => void;
  label: string;
  required?: boolean;
};

export default function ExperienceList({ items, onChange, label, required }: Props) {
  const { t } = useTranslation("form");
  return (
    <RepeatableGroup
      label={label}
      required={required}
      items={items}
      onChange={onChange}
      makeEmpty={emptyExperience}
      max={10}
      addLabel={t("experience.add")}
      itemTitle={(item, i) => item.title || item.company || t("experience.item", { n: i + 1 })}
      renderItem={(item, update) => (
        <>
          <TextField
            label={t("experience.title")}
            value={item.title}
            onChange={(v) => update({ title: v })}
            placeholder={t("experience.titlePlaceholder")}
          />
          <TextField
            label={t("experience.company")}
            value={item.company}
            onChange={(v) => update({ company: v })}
          />
          <MonthYearInput
            label={t("experience.start")}
            value={item.start}
            onChange={(v) => update({ start: v })}
          />
          <MonthYearInput
            label={t("experience.end")}
            value={item.end}
            disabled={item.current}
            onChange={(v) => update({ end: v })}
          />
          <label className="flex items-center gap-2 text-sm text-soft">
            <input
              type="checkbox"
              checked={item.current}
              onChange={(e) => update({ current: e.target.checked, end: "" })}
            />
            {t("experience.current")}
          </label>
        </>
      )}
    />
  );
}