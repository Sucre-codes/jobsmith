import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Page } from "./StaticPages";
import AdSlot from "../components/AdSlot";


export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  const { t, i18n } = useTranslation("pages");
  const lng = i18n.resolvedLanguage ?? "en";
  const date = new Intl.DateTimeFormat(lng, { month: "long", year: "numeric" }).format(
    new Date(2026, 11, 1)
  );

  return (
    <Page title={title}>
      <p className="text-sm text-muted">{t("legal.updated", { date })}</p>
      {lng !== "en" && <p className="rounded-lg bg-sunken p-3 text-sm text-soft">{t("legal.note")}</p>}
      {children}
      <AdSlot className="mt-14" />
    </Page>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="mt-4 text-xl font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1.5 ps-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}