import { useTranslation } from "react-i18next";
import { specOf, type ProfileDraft } from "@jobsmith/shared";
import type { Analysis } from "../api";
import { fieldLabel, fieldPlaceholder } from "../fieldText";
import EducationList from "./EducationList";
import ExperienceList from "./ExperienceList";
import ExperienceNotice from "./ExperienceNotice";
import ProjectList from "./ProjectList";
import TagInput from "./TagInput";
import UrlInput from "./UrlInput";

type Props = {
  field: Analysis["fields"][number];
  draft: ProfileDraft;
  yearsRequired: number | null;
  onSet: <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => void;
};

export default function FieldRenderer({ field, draft, yearsRequired, onSet }: Props) {
  const { t } = useTranslation("form");

  switch (field.key) {
    case "github":
    case "portfolio":
    case "linkedin":
    case "behance": {
      const spec = specOf(field.key);
      return (
        <UrlInput
          label={fieldLabel(field.key)}
          required={field.required}
          prefix={spec.prefix}
          placeholder={fieldPlaceholder(field.key)}
          value={draft[field.key]}
          onChange={(v) => onSet(field.key, v)}
        />
      );
    }

    case "skills":
    case "tools":
    case "certifications":
    case "spokenLanguages":
      return (
        <TagInput
          label={fieldLabel(field.key)}
          required={field.required}
          placeholder={fieldPlaceholder(field.key)}
          hint={field.options.length > 0 ? t("hint.prefilled") : undefined}
          value={draft[field.key]}
          onChange={(v) => onSet(field.key, v)}
        />
      );

    case "experience":
      return (
        <div className="flex flex-col gap-3">
          <ExperienceNotice items={draft.experience} yearsRequired={yearsRequired} />
          <ExperienceList
            label={fieldLabel("experience")}
            required={field.required}
            items={draft.experience}
            onChange={(v) => onSet("experience", v)}
          />
        </div>
      );

    case "education":
      return (
        <EducationList
          label={fieldLabel("education")}
          required={field.required}
          items={draft.education}
          onChange={(v) => onSet("education", v)}
        />
      );

    case "projects":
      return (
        <ProjectList
          label={fieldLabel("projects")}
          required={field.required}
          items={draft.projects}
          onChange={(v) => onSet("projects", v)}
        />
      );
  }
}