import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="w-full max-w-2xl py-6">
      <h1 className="text-3xl font-semibold text-ink sm:text-4xl">{title}</h1>
      <div className="mt-6 flex flex-col gap-4 text-base leading-relaxed text-soft">{children}</div>
    </article>
  );
}

export function AboutPage() {
  const { t } = useTranslation("pages");
  return (
    <Page title={t("about.title")}>
      <p>{t("about.p1")}</p>
      <p>{t("about.p2")}</p>
      <p>{t("about.p3")}</p>
    </Page>
  );
}

export function HowToUsePage() {
  const { t } = useTranslation("pages");
  return (
    <Page title={t("howTo.title")}>
      <p>{t("howTo.soon")}</p>
    </Page>
  );
}

export function PrivacyPage() {
  const { t } = useTranslation("pages");
  return (
    <Page title={t("privacy.title")}>
      <p>{t("privacy.soon")}</p>
    </Page>
  );
}

export function TermsPage() {
  const { t } = useTranslation("pages");
  return (
    <Page title={t("terms.title")}>
      <p>{t("terms.soon")}</p>
    </Page>
  );
}

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <Page title={t("notFound.title")}>
      <p>{t("notFound.body")}</p>
      <p>
        <Link to="/" className="text-ember-text underline underline-offset-4">
          {t("notFound.cta")}
        </Link>
      </p>
    </Page>
  );
}