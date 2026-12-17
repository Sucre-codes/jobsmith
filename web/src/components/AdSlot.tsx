import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const CLIENT = import.meta.env.VITE_ADSENSE_CLIENT as string | undefined;
const SLOT = import.meta.env.VITE_ADSENSE_SLOT as string | undefined;

export default function AdSlot({ className = "" }: { className?: string }) {
  const { t } = useTranslation();
  const pushed = useRef(false);

  useEffect(() => {
    if (!CLIENT || !SLOT || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // An ad blocker or a slow script can stop this. The page works without it.
    }
  }, []);

  if (!CLIENT || !SLOT) return null;

  return (
    <aside aria-label={t("ads.label")} className={`w-full ${className}`}>
      <p className="mb-1 text-center text-[10px] uppercase tracking-wide text-faint">
        {t("ads.label")}
      </p>
      <ins
        className="adsbygoogle block min-h-[90px]"
        style={{ display: "block" }}
        data-ad-client={CLIENT}
        data-ad-slot={SLOT}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}