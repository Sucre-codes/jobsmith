import { useState } from "react";
import { useTranslation } from "react-i18next";
import { analyze, describeError, type Analysis } from "../api";
import { hasValidPass } from "../pass";
import HumanCheck from "./HumanCheck";

type Mode = "text" | "link";

const field =
  "mt-4 w-full rounded-xl bg-paper p-3 text-ink outline-none ring-1 ring-line placeholder:text-faint focus:ring-ember";

export default function JobInput({ onDone }: { onDone: (a: Analysis) => void }) {
  const { t } = useTranslation("tool");
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [verified, setVerified] = useState(() => hasValidPass());

  const value = mode === "text" ? text : url;

  async function submit() {
    setProblem(null);
    setLoading(true);
    const outcome = await analyze(mode === "text" ? { text } : { url });
    setLoading(false);

    if (outcome.ok) {
      onDone(outcome.analysis);
      return;
    }
    const info = describeError(outcome.error, outcome.retryAfter);
    setProblem(info.message);
    if (info.suggestPaste) setMode("text");
  }

  return (
    <div className="w-full max-w-xl rounded-2xl border border-line bg-surface p-5 shadow-lg sm:p-6">
      <h2 className="text-2xl font-semibold text-ink">{t("start.title")}</h2>
      <p className="mt-1 text-sm text-muted">{t("start.subtitle")}</p>

      <div className="mt-4 flex gap-2">
        {(["text", "link"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              mode === m ? "bg-ember text-white" : "bg-sunken text-soft"
            }`}
          >
            {m === "text" ? t("start.tabText") : t("start.tabLink")}
          </button>
        ))}
      </div>

      {mode === "text" ? (
        <textarea
          rows={10}
          maxLength={20000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("start.placeholderText")}
          className={field}
        />
      ) : (
        <input
          type="url"
          maxLength={2048}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={t("start.placeholderLink")}
          className={field}
        />
      )}

      {!verified && (
        <div className="mt-4">
          <HumanCheck onVerified={() => setVerified(true)} />
        </div>
      )}

      {problem && <p className="mt-3 text-sm text-warn-text">{problem}</p>}

      <button
        type="button"
        onClick={submit}
        disabled={loading || !verified || value.trim().length === 0}
        className="mt-4 w-full rounded-xl bg-ember py-2.5 font-semibold text-white disabled:opacity-50"
      >
        {loading ? t("start.reading") : t("start.next")}
      </button>
    </div>
  );
}