import { useTranslation } from "react-i18next";
import { emptyEducation, type EducationItem } from "@jobsmith/shared";
import RepeatableGroup from "./RepeatableGroup";
import TextField from "./TextField";
import YearInput from "./YearInput";

type Props = {
  items: EducationItem[];
  onChange: (items: EducationItem[]) => void;
  label: string;
  required?: boolean;
};

export default function EducationList({ items, onChange, label, required }: Props) {
  const { t } = useTranslation("form");
  return (
    <RepeatableGroup
      label={label}
      required={required}
      items={items}
      onChange={onChange}
      makeEmpty={emptyEducation}
      max={5}
      addLabel={t("education.add")}
      itemTitle={(item, i) => item.school || t("education.item", { n: i + 1 })}
      renderItem={(item, update) => (
        <>
          <TextField
            label={t("education.school")}
            value={item.school}
            onChange={(v) => update({ school: v })}
            placeholder={t("education.schoolPlaceholder")}
          />
          <TextField
            label={t("education.degree")}
            value={item.degree}
            onChange={(v) => update({ degree: v })}
            placeholder={t("education.degreePlaceholder")}
          />
          <YearInput
            label={t("education.year")}
            value={item.year}
            onChange={(v) => update({ year: v })}
          />
        </>
      )}
    />
  );
}