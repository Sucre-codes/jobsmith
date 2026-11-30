import { useState } from "react";
import { Copy, Download } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { GenerateResponse } from "@jobsmith/shared";
import { copyText } from "../clipboard";
import { makeFile, type FileKind, type JobInfo } from "../pdf/download";
import { saveBlob } from "../pdf/save";
import type { TemplateId } from "../pdf/styles";
import { useToast } from "../toast";

type Props = {
  result: GenerateResponse;
  job: JobInfo;
  template: TemplateId;
};

const FILES = [
  { kind: "resume", key: "files.resume" },
  { kind: "letterPdf", key: "files.letterPdf" },
  { kind: "letterTxt", key: "files.letterTxt" },
] as const satisfies readonly { kind: FileKind; key: string }[];

const buttonClass =
  "inline-flex items-center gap-2 rounded-lg bg-sunken px-3 py-2 text-sm text-ink disabled:opacity-60";

export default function DownloadPanel({ result, job, template }: Props) {
  const { t } = useTranslation("results");
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function one(kind: FileKind) {
    setBusy(true);
    try {
      const file = await makeFile(kind, result, job, template);
      saveBlob(file.blob, file.name);
    } catch {
      toast.error(t("files.makeFailed"));
    }
    setBusy(false);
  }

  async function copyLetter() {
    const ok = await copyText(result.coverLetter);
    if (ok) toast.success(t("files.letterCopied"));
    else toast.error(t("files.letterCopyFailed"));
  }

  return (
    <div className="mt-4">
      <p className="mb-2 text-xs uppercase tracking-wide text-muted">{t("files.title")}</p>
      <div className="flex flex-wrap gap-2">
        {FILES.map((f) => (
          <button
            key={f.kind}
            type="button"
            onClick={() => one(f.kind)}
            disabled={busy}
            className={buttonClass}
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            {t(f.key)}
          </button>
        ))}
        <button type="button" onClick={copyLetter} className={buttonClass}>
          <Copy aria-hidden="true" className="h-4 w-4" />
          {t("files.copyLetter")}
        </button>
      </div>
    </div>
  );
}