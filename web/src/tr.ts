import i18n from "./i18n";

export const tr = (key: string, options?: Record<string, unknown>): string =>
  (i18n.t as unknown as (k: string, o?: object) => string)(key, options);