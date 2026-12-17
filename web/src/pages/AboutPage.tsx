import { Link } from "react-router-dom";
import { BadgeCheck, ClipboardPaste, Download, Lock, ScanText, UserCheck, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import Logo from "../components/Logo";
import AdSlot from "../components/AdSlot";

const HOW = [
  { id: "paste", icon: ClipboardPaste },
  { id: "details", icon: UserRound },
  { id: "download", icon: Download },
] as const;

const PRINCIPLES = [
  { id: "yours", icon: UserCheck },
  { id: "honest", icon: BadgeCheck },
  { id: "ats", icon: ScanText },
  { id: "private", icon: Lock },
] as const;

export default function AboutPage() {
  const { t } = useTranslation("pages");

  return (
    <article className="w-full max-w-4xl py-6">
      <header className="relative overflow-hidden rounded-3xl border border-line bg-surface px-6 py-12 sm:px-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-16 -top-16 h-64 w-64 rounded-full bg-ember/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute end-10 top-24 h-20 w-20 rounded-full bg-warn/10"
        />
        <Logo size={48} withName={false} />
        <p className="mt-6 text-sm font-medium uppercase tracking-wide text-ember-text">
          {t("about.eyebrow")}
        </p>
        <h1 className="mt-2 max-w-2xl text-4xl font-semibold leading-tight text-ink sm:text-5xl">
          {t("about.headline")}
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-soft">{t("about.lead")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="rounded-xl bg-ember px-5 py-3 font-semibold text-white">
            {t("about.ctaStart")}
          </Link>
          <Link to="/how-to-use" className="rounded-xl bg-sunken px-5 py-3 font-medium text-ink">
            {t("about.ctaHow")}
          </Link>
        </div>
      </header>

      <section className="mt-14 grid gap-6 md:grid-cols-[1fr_1.4fr] md:gap-12">
        <h2 className="text-3xl font-semibold text-ink">{t("about.storyTitle")}</h2>
        <div className="space-y-4 leading-relaxed text-soft">
          <p>{t("about.story1")}</p>
          <p>{t("about.story2")}</p>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-3xl font-semibold text-ink">{t("about.howTitle")}</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {HOW.map(({ id, icon: Icon }, i) => (
            <li key={id} className="relative rounded-2xl border border-line bg-surface p-5">
              <span className="absolute -top-3 start-5 rounded-full bg-ember px-2.5 py-0.5 text-xs font-semibold text-white">
                {i + 1}
              </span>
              <Icon aria-hidden="true" className="h-6 w-6 text-ember-text" />
              <h3 className="mt-3 text-lg font-semibold text-ink">{t(`about.how.${id}.title`)}</h3>
              <p className="mt-1 text-sm leading-relaxed text-soft">{t(`about.how.${id}.text`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14">
        <h2 className="text-3xl font-semibold text-ink">{t("about.principlesTitle")}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {PRINCIPLES.map(({ id, icon: Icon }) => (
            <div key={id} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ember/10">
                <Icon aria-hidden="true" className="h-5 w-5 text-ember-text" />
              </span>
              <div>
                <h3 className="font-semibold text-ink">{t(`about.principles.${id}.title`)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-soft">
                  {t(`about.principles.${id}.text`)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 rounded-2xl border border-line bg-sunken/60 p-6">
        <h2 className="text-xl font-semibold text-ink">{t("about.limitsTitle")}</h2>
        <p className="mt-2 leading-relaxed text-soft">{t("about.limits")}</p>
      </section>
      <AdSlot className="mt-14" />
      <section className="mt-14 rounded-3xl bg-ember px-6 py-10 text-center text-white sm:px-12">
        <h2 className="font-display text-3xl font-semibold">{t("about.ctaTitle")}</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/" className="rounded-xl bg-white px-5 py-3 font-semibold text-ember-strong">
            {t("about.ctaStart")}
          </Link>
          <Link
            to="/how-to-use"
            className="rounded-xl border border-white/50 px-5 py-3 font-medium text-white"
          >
            {t("about.ctaHow")}
          </Link>
        </div>
      </section>

      <section className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
        <div>
          <h2 className="text-lg font-semibold text-ink">{t("about.contactTitle")}</h2>
          <p className="mt-1 text-sm text-soft">{t("about.contactText")}</p>
        </div>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("jobsmith:feedback"))}
          className="rounded-xl bg-sunken px-5 py-3 font-medium text-ink"
        >
          {t("about.contactButton")}
        </button>
      </section>
    </article>
  );
}