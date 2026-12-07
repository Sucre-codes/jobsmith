import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import resourcesToBackend from "i18next-resources-to-backend";
import { initReactI18next } from "react-i18next";
import { SUPPORTED } from "./languages";

export const LANG_KEY = "jobsmith:lang";

function syncPage(): void {
  const lng = i18n.resolvedLanguage ?? "en";
  document.documentElement.lang = lng;
  document.documentElement.dir = i18n.dir(lng);
}

export async function initI18n(): Promise<void> {
  await i18n
    .use(LanguageDetector)
    .use(
      resourcesToBackend(
        (language: string, namespace: string) => import(`./locales/${language}/${namespace}.json`)
      )
    )
    .use(initReactI18next)
    .init({
      supportedLngs: SUPPORTED,
      nonExplicitSupportedLngs: true,
      load: "languageOnly",
      fallbackLng: "en",
      ns: ["common", "errors", "tool", "form", "results", "pages"],
      defaultNS: "common",
      detection: {
        order: ["localStorage", "navigator"],
        lookupLocalStorage: LANG_KEY,
        caches: [],
      },
      interpolation: { escapeValue: false },
      react: { useSuspense: false },
    });

  syncPage();
  i18n.on("languageChanged", syncPage);
}

export async function chooseLanguage(code: string): Promise<void> {
  try {
    localStorage.setItem(LANG_KEY, code);
  } catch {
    // Storage can be blocked. The choice just won't be remembered.
  }
  await i18n.changeLanguage(code);
}

export default i18n;