import type { FieldKey } from "@jobsmith/shared";
import { tr } from "./tr";

export const fieldLabel = (key: FieldKey): string => tr(`form:fields.${key}.label`);
export const fieldPlaceholder = (key: FieldKey): string => tr(`form:fields.${key}.placeholder`);
export const fieldProblem = (key: FieldKey): string => tr(`form:fields.${key}.problem`);