import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <section className="flex w-full max-w-3xl flex-col items-center py-10 text-center md:py-16">
      <svg
        viewBox="0 0 240 200"
        role="img"
        aria-label={t("notFound.art")}
        className="h-48 w-auto sm:h-56"
      >
        <circle cx="120" cy="104" r="88" className="fill-ember/10" />
        <g transform="rotate(-8 120 104)">
          <rect
            x="70"
            y="34"
            width="100"
            height="136"
            rx="10"
            strokeWidth="2"
            className="fill-surface stroke-line-strong"
          />
          <rect x="84" y="52" width="44" height="7" rx="3.5" className="fill-line-strong" />
          <rect x="84" y="68" width="72" height="5" rx="2.5" className="fill-line" />
          <rect x="84" y="80" width="64" height="5" rx="2.5" className="fill-line" />
          <rect x="84" y="92" width="70" height="5" rx="2.5" className="fill-line" />
          <rect x="84" y="112" width="40" height="6" rx="3" className="fill-line-strong" />
          <rect x="84" y="126" width="68" height="5" rx="2.5" className="fill-line" />
          <rect x="84" y="138" width="52" height="5" rx="2.5" className="fill-line" />
        </g>
        <circle cx="170" cy="62" r="24" className="fill-ember" />
        <text
          x="170"
          y="73"
          textAnchor="middle"
          fontSize="30"
          fontWeight="600"
          fill="#ffffff"
          className="font-display"
        >
          ?
        </text>
        <path d="M58 56l3.4 7.2 7.2 3.4-7.2 3.4L58 77.2l-3.4-7.2-7.2-3.4 7.2-3.4z" fill="#FCD34D" />
        <path d="M196 136l2.2 4.6 4.6 2.2-4.6 2.2-2.2 4.6-2.2-4.6-4.6-2.2 4.6-2.2z" fill="#F59E0B" />
      </svg>

      <p className="mt-6 text-sm font-medium uppercase tracking-wide text-ember-text">
        {t("notFound.eyebrow")}
      </p>
      <h1 className="mt-2 text-4xl font-semibold text-ink sm:text-5xl">{t("notFound.title")}</h1>
      <p className="mt-4 max-w-md text-lg leading-relaxed text-soft">{t("notFound.body")}</p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="rounded-xl bg-ember px-5 py-3 font-semibold text-white">
          {t("notFound.cta")}
        </Link>
        <Link to="/how-to-use" className="rounded-xl bg-sunken px-5 py-3 font-medium text-ink">
          {t("notFound.how")}
        </Link>
      </div>
    </section>
  );
}