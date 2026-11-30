import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PassError, exchangeToken } from "../pass";
import { currentTheme } from "../theme";
import { loadTurnstileApi } from "../turnstile";

type Props = {
  onVerified: () => void;
};

type ErrorKey =
  | "check.notSetUp"
  | "check.didntLoad"
  | "check.didntLoadOffline"
  | "check.unavailable"
  | "check.tooMany"
  | "check.offline"
  | "check.failed";

function keyFor(error: unknown): ErrorKey {
  if (error instanceof PassError) {
    if (error.code === "check_unavailable") return "check.unavailable";
    if (error.code === "too_many_requests") return "check.tooMany";
    if (error.code === "network") return "check.offline";
  }
  return "check.failed";
}

export default function HumanCheck({ onVerified }: Props) {
  const { t } = useTranslation("tool");
  const box = useRef<HTMLDivElement>(null);
  const latest = useRef(onVerified);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    latest.current = onVerified;
  });

  useEffect(() => {
    const el = box.current;
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
    if (!el || !siteKey) {
      setError("check.notSetUp");
      return;
    }

    let cancelled = false;
    let widget = "";

    loadTurnstileApi()
      .then((api) => {
        if (cancelled) return;
        widget = api.render(el, {
          sitekey: siteKey,
          appearance: "always",
          theme: currentTheme(),
          callback: async (token: string) => {
            try {
              await exchangeToken(token);
              if (!cancelled) latest.current();
            } catch (err) {
              if (!cancelled) setError(keyFor(err));
            }
          },
          "error-callback": () => {
            if (!cancelled) setError("check.didntLoad");
          },
          "expire-callback": () => {
            if (!cancelled) api.reset(widget);
          },
        });
      })
      .catch(() => {
        if (!cancelled) setError("check.didntLoadOffline");
      });

    return () => {
      cancelled = true;
      try {
        if (widget) window.turnstile?.remove(widget);
      } catch {
        // The widget may already be gone.
      }
    };
  }, [attempt]);

  function retry() {
    setError(null);
    setAttempt((n) => n + 1);
  }

  return (
    <div>
      <div ref={box} className="min-h-[65px]" />
      {error ? (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <p className="text-sm text-bad-text">{t(error)}</p>
          <button
            type="button"
            onClick={retry}
            className="rounded-lg bg-sunken px-3 py-1.5 text-sm text-ink"
          >
            {t("check.retry")}
          </button>
        </div>
      ) : (
        <p className="mt-2 text-xs text-muted">{t("check.hint")}</p>
      )}
    </div>
  );
}