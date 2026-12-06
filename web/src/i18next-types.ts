import "i18next";
import type common from "./locales/en/common.json";
import type errors from "./locales/en/errors.json";
import type form from "./locales/en/form.json";
import type pages from "./locales/en/pages.json";
import type tool from "./locales/en/tool.json";
import type results from "./locales/en/results.json";
import type howto from "./locales/en/howto.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof common;
      errors: typeof errors;
      form: typeof form;
      pages: typeof pages;
      tool: typeof tool;
      results: typeof results;
      howto: typeof howto;
    };
  }
}