import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DeviceToggle from "./howto/DeviceToggle";
import { STEPS, StepMock, type Device } from "./howto/Mocks";

type Props = {
  open: boolean;
  onClose: () => void;
};

const STEP_MS = 7000;

export default function HowToModal({ open, onClose }: Props) {
  const { t } = useTranslation("howto");
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const [device, setDevice] = useState<Device>("laptop");
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setStep(0);
      setDevice(window.matchMedia("(max-width: 639px)").matches ? "phone" : "laptop");
      setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const last = STEPS.length - 1;
  const id = STEPS[step];

  useEffect(() => {
    if (!open || !playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStep((s) => Math.min(last, s + 1)), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [open, playing, step, last]);

  function go(n: number) {
    setPlaying(false);
    setStep(Math.min(last, Math.max(0, n)));
  }

  const arrow =
    "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium disabled:opacity-40";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(step + 1);
        if (e.key === "ArrowLeft") go(step - 1);
      }}
      className="m-auto max-h-[92vh] w-[min(94vw,36rem)] overflow-auto rounded-2xl bg-surface p-0 text-ink backdrop:bg-black/70"
    >
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <h2 className="text-lg font-semibold text-ink">{t("modal.title")}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("modal.close")}
          className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-ink"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-col gap-4 p-5">
        <div className="flex justify-center">
          <DeviceToggle value={device} onChange={setDevice} />
        </div>

        <div key={`${id}-${device}`} className="step-in">
          <StepMock step={id} device={device} />
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-ember-text">
              {t("modal.stepOf", { current: step + 1, total: STEPS.length })}
            </p>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t("modal.pause") : t("modal.play")}
              title={playing ? t("modal.pause") : t("modal.play")}
              className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-ink"
            >
              {playing ? (
                <Pause aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Play aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
              )}
            </button>
          </div>
          <div aria-live="polite">
            <h3 className="mt-1 text-xl font-semibold text-ink">{t(`steps.${id}.title`)}</h3>
            <p className="mt-1 text-sm leading-relaxed text-soft">{t(`steps.${id}.short`)}</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => go(step - 1)}
            disabled={step === 0}
            className={`${arrow} bg-sunken text-ink`}
          >
            <ChevronLeft aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
            {t("modal.prev")}
          </button>

          <div className="flex items-center gap-1.5">
            {STEPS.map((s, i) => (
              <button
                key={s}
                type="button"
                onClick={() => go(i)}
                aria-label={t("modal.goTo", { n: i + 1 })}
                aria-current={i === step}
                className={`relative h-2 overflow-hidden rounded-full transition-all ${
                  i === step ? "w-8" : "w-2"
                } ${i < step ? "bg-ember/60" : "bg-line-strong"}`}
              >
                {i === step && (
                  <span
                    key={`${step}-${playing}`}
                    className="absolute inset-y-0 start-0 rounded-full bg-ember"
                    style={
                      playing
                        ? { animation: `dot-fill ${STEP_MS}ms linear forwards` }
                        : { width: "100%" }
                    }
                  />
                )}
              </button>
            ))}
          </div>

          {step < last ? (
            <button
              type="button"
              onClick={() => go(step + 1)}
              className={`${arrow} bg-ember text-white`}
            >
              {t("modal.next")}
              <ChevronRight aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
            </button>
          ) : (
            <button type="button" onClick={onClose} className={`${arrow} bg-ember text-white`}>
              {t("modal.done")}
            </button>
          )}
        </div>

        <Link
          to="/how-to-use"
          onClick={onClose}
          className="text-center text-sm text-ember-text underline underline-offset-4"
        >
          {t("modal.fullGuide")}
        </Link>
      </div>
    </dialog>
  );
}