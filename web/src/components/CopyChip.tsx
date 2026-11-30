import { Copy } from "lucide-react";
import { useTranslation } from "react-i18next";
import { copyText } from "../clipboard";
import { useToast } from "../toast";

type Props = {
  label: string;
  value: string;
  display?: string;
};

export default function CopyChip({ label, value, display }: Props) {
  const { t } = useTranslation("results");
  const toast = useToast();
  const action = t("copy.action", { what: label });

  async function copy() {
    const ok = await copyText(value);
    if (ok) toast.success(t("copy.done", { what: label }));
    else toast.error(t("copy.failed"));
  }

  return (
    <button
      type="button"
      onClick={copy}
      title={action}
      aria-label={`${action} (${value})`}
      className="group inline-flex max-w-full items-center gap-2 rounded-lg bg-sunken/60 px-3 py-1.5 text-start text-sm text-ink hover:bg-sunken"
    >
      <span className="truncate">{display ?? value}</span>
      <Copy aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-muted group-hover:text-ink" />
    </button>
  );
}