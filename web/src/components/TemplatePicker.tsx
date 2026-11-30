import { useState } from "react";
import { Check, ZoomIn } from "lucide-react";
import { useTranslation } from "react-i18next";
import { TEMPLATES, type TemplateId } from "../pdf/styles";
import Lightbox from "./Lightbox";

type Props = {
  value: TemplateId;
  onChange: (id: TemplateId) => void;
};

export default function TemplatePicker({ value, onChange }: Props) {
  const { t } = useTranslation("form");
  const [zoomId, setZoomId] = useState<TemplateId | null>(null);
  const zoomed = TEMPLATES.find((x) => x.id === zoomId) ?? TEMPLATES[0];
  const zoomedLabel = t(`look.${zoomed.id}`);

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink">{t("look.title")}</p>

      <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label={t("look.title")}>
        {TEMPLATES.map((tpl) => {
          const selected = value === tpl.id;
          const label = t(`look.${tpl.id}`);
          return (
            <div key={tpl.id} className="relative">
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange(tpl.id)}
                className={`block w-full overflow-hidden rounded-lg bg-white ring-2 ${
                  selected ? "ring-ember" : "ring-line-strong"
                }`}
              >
                <img
                  src={`/templates/${tpl.id}.png`}
                  alt={t("look.sample", { label })}
                  loading="lazy"
                  className="aspect-[1/1.414] w-full object-cover object-top"
                />
              </button>

              {selected && (
                <span className="pointer-events-none absolute start-1.5 top-1.5 rounded-full bg-ember p-1 text-white">
                  <Check aria-hidden="true" className="h-3 w-3" />
                </span>
              )}

              <button
                type="button"
                onClick={() => setZoomId(tpl.id)}
                aria-label={t("look.preview", { label })}
                className="absolute end-1.5 top-1.5 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/75"
              >
                <ZoomIn aria-hidden="true" className="h-3.5 w-3.5" />
              </button>

              <p
                className={`mt-1 text-center text-xs ${
                  selected ? "font-semibold text-ink" : "text-muted"
                }`}
              >
                {label}
              </p>
            </div>
          );
        })}
      </div>

      <p className="mt-2 text-xs text-muted">
        {t(`look.blurb.${value}`)} {t("look.ats")}
      </p>

      <Lightbox
        open={zoomId !== null}
        title={t("look.sample", { label: zoomedLabel })}
        src={`/templates/${zoomed.id}.png`}
        alt={t("look.sample", { label: zoomedLabel })}
        actionLabel={value === zoomed.id ? t("look.selected") : t("look.use", { label: zoomedLabel })}
        onAction={() => {
          onChange(zoomed.id);
          setZoomId(null);
        }}
        onClose={() => setZoomId(null)}
      />
    </div>
  );
}