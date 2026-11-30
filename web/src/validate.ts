import { Basics, isFieldValid, type ProfileDraft } from "@jobsmith/shared";
import type { Analysis } from "./api";
import { fieldLabel, fieldProblem } from "./fieldText";
import { tr } from "./tr";

type Field = Analysis["fields"][number];

function isEmpty(value: unknown): boolean {
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "string") return value.trim() === "";
  return value == null;
}

export function validateBasics(draft: ProfileDraft): string | null {
  const result = Basics.safeParse(draft.basics);
  if (result.success) return null;
  const bad = result.error.issues[0]?.path[0];
  return tr(bad === "email" ? "form:validate.email" : "form:validate.basics");
}

export function validateFields(fields: Field[], draft: ProfileDraft): string | null {
  for (const f of fields) {
    const value = draft[f.key];
    if (f.required && isEmpty(value)) {
      return tr("form:validate.required", { label: fieldLabel(f.key) });
    }
    if (!isFieldValid(f.key, value)) return fieldProblem(f.key);
  }
  return null;
}