import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";

const IDS = ["free", "details", "ats", "ai", "links", "save", "get", "check", "languages"] as const;

export default function Faq() {
  const { t } = useTranslation("pages");

  return (
    <section aria-labelledby="faq-title" className="mt-4 w-full max-w-xl">
      <h2 id="faq-title" className="text-xl font-semibold text-ink">
        {t("faq.title")}
      </h2>
      <div className="mt-3 divide-y divide-line rounded-2xl border border-line bg-surface">
        {IDS.map((id) => (
          <details key={id} className="group px-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3 text-start text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
              {t(`faq.items.${id}.q`)}
              <ChevronDown
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180"
              />
            </summary>
            <p className="pb-4 text-sm leading-relaxed text-soft">{t(`faq.items.${id}.a`)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}