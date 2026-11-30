import { useTranslation } from "react-i18next";
import { emptyProject, type ProjectItem } from "@jobsmith/shared";
import RepeatableGroup from "./RepeatableGroup";
import TextField from "./TextField";
import UrlInput from "./UrlInput";

type Props = {
  items: ProjectItem[];
  onChange: (items: ProjectItem[]) => void;
  label: string;
  required?: boolean;
};

export default function ProjectList({ items, onChange, label, required }: Props) {
  const { t } = useTranslation("form");
  return (
    <RepeatableGroup
      label={label}
      required={required}
      items={items}
      onChange={onChange}
      makeEmpty={emptyProject}
      max={8}
      addLabel={t("projects.add")}
      itemTitle={(item, i) => item.name || t("projects.item", { n: i + 1 })}
      renderItem={(item, update) => (
        <>
          <TextField
            label={t("projects.name")}
            value={item.name}
            onChange={(v) => update({ name: v })}
          />
          <TextField
            label={t("projects.description")}
            value={item.description}
            maxLength={200}
            onChange={(v) => update({ description: v })}
            placeholder={t("projects.descriptionPlaceholder")}
          />
          <UrlInput
            label={t("projects.link")}
            value={item.url}
            onChange={(v) => update({ url: v })}
            placeholder={t("projects.linkPlaceholder")}
          />
        </>
      )}
    />
  );
}