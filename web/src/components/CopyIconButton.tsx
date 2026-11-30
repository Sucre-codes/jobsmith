import { Copy } from "lucide-react";
import { useTranslation } from "react-i18next";
import { copyText } from "../clipboard";
import { useToast } from "../toast";

type Props = {
  what: string;
  text: string;
};

export default function CopyIconButton({ what, text }: Props) {
  const { t } = useTranslation("results");
  const toast = useToast();
  const action = t("copy.action", { what });

  async function copy() {
    const ok = await copyText(text);
    if (ok) toast.success(t("copy.done", { what }));
    else toast.error(t("copy.failed"));
  }

  return (
    <button
      type="button"
      onClick={copy}
      title={action}
      aria-label={action}
      className="shrink-0 rounded-lg p-2 text-soft hover:bg-sunken hover:text-ink"
    >
      <Copy aria-hidden="true" className="h-4 w-4" />
    </button>
  );
}