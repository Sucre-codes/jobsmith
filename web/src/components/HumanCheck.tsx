import { useEffect, useRef, useState } from "react";
import { PassError, exchangeToken } from "../pass";
import { loadTurnstileApi } from "../turnstile";

type Props = {
  onVerified: () => void;
};

function messageFor(error: unknown): string {
  if (error instanceof PassError) {
    if (error.code === "check_unavailable") {
      return "The human check is unavailable right now. Try again in a moment.";
    }
    if (error.code === "too_many_requests") {
      return "Too many attempts. Please try again later.";
    }
    if (error.code === "network") {
      return "Can't reach the server. Check your connection and try again.";
    }
  }
  return "We couldn't confirm you're a real person. Please try again.";
}

export default function HumanCheck({ onVerified }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const latest = useRef(onVerified);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    latest.current = onVerified;
  });

  useEffect(() => {
    const el = box.current;
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
    if (!el || !siteKey) {
      setError("The human check isn't set up. Reload the page.");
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
          theme: "dark",
          callback: async (token: string) => {
            try {
              await exchangeToken(token);
              if (!cancelled) latest.current();
            } catch (err) {
              if (!cancelled) setError(messageFor(err));
            }
          },
          "error-callback": () => {
            if (!cancelled) setError("The human check didn't load. Please try again.");
          },
          "expire-callback": () => {
            if (!cancelled) api.reset(widget);
          },
        });
      })
      .catch(() => {
        if (!cancelled) setError("The human check didn't load. Check your connection and try again.");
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
          <p className="text-sm text-red-300">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="rounded-lg bg-slate-700 px-3 py-1.5 text-sm text-slate-100"
          >
            Try again
          </button>
        </div>
      ) : (
        <p className="mt-2 text-xs text-slate-400">Complete this quick check to continue.</p>
      )}
    </div>
  );
}