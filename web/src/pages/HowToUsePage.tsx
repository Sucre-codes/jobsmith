import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DeviceToggle from "../components/howto/DeviceToggle";
import AdSlot from "../components/AdSlot";
import { STEPS, StepMock, type Device } from "../components/howto/Mocks";

export default function HowToUsePage() {
  const { t } = useTranslation("howto");
  const [device, setDevice] = useState<Device>(() =>
    window.matchMedia("(max-width: 639px)").matches ? "phone" : "laptop"
  );

  return (
    <article className="w-full max-w-4xl py-6">
      <h1 className="text-3xl font-semibold text-ink sm:text-4xl">{t("page.title")}</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-soft">{t("page.intro")}</p>

      <div className="mt-6 flex items-center gap-3">
        <span className="text-sm text-muted">{t("page.showOn")}</span>
        <DeviceToggle value={device} onChange={setDevice} />
      </div>

      <ol className="mt-10 flex flex-col gap-14">
        {STEPS.map((id, i) => (
          <li key={id} className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
            <div className={i % 2 === 1 ? "md:order-2" : ""}>
              <p className="text-sm font-medium text-ember-text">
                {t("modal.stepOf", { current: i + 1, total: STEPS.length })}
              </p>
              <h2 className="mt-1 text-2xl font-semibold text-ink">{t(`steps.${id}.title`)}</h2>
              <p className="mt-3 leading-relaxed text-soft">{t(`steps.${id}.detail`)}</p>
              <p className="mt-4 rounded-lg bg-sunken p-3 text-sm leading-relaxed text-soft">
                <span className="font-semibold text-ink">{t("page.tip")} </span>
                {t(`steps.${id}.tip`)}
              </p>
            </div>
            <StepMock step={id} device={device} />
          </li>
        ))}
      </ol>
          <AdSlot className="mt-14" />
      <div className="mt-14">
        <Link
          to="/"
          className="inline-flex rounded-xl bg-ember px-5 py-3 font-semibold text-white"
        >
          {t("page.start")}
        </Link>
      </div>
    </article>
  );
}