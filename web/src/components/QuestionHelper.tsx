import { useState, type ReactNode } from "react";
import { Copy, Loader, SendHorizontal, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  MAX_QA,
  countWords,
  parseLimit,
  type ProfileDraft,
  type QaItem,
  type ResumeLang
} from "@jobsmith/shared";
import { askQuestion, describeAnswerError } from "../answer";
import type { Analysis } from "../api";
import { copyText } from "../clipboard";
import { buildRequest } from "../generate";
import { useToast } from "../toast";

type Props = {
  analysis: Analysis;
  draft: ProfileDraft;
  language: ResumeLang;
  items: QaItem[];
  onChange: (items: QaItem[]) => void;
};

const HAS_PLACEHOLDER = /\[[^\]\n]{2,80}\]/;
const SPLIT_PLACEHOLDER = /(\[[^\]\n]{2,80}\])/g;

function highlight(text: string): ReactNode[] {
  return text.split(SPLIT_PLACEHOLDER).map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded bg-warn/20 px-1 text-warn-text">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export default function QuestionHelper({ analysis, draft, language ,items, onChange }: Props) {
  const { t } = useTranslation("results");
  const toast = useToast();
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);

  const trimmed = question.trim();
  const limit = parseLimit(trimmed);
  const canSend = trimmed.length >= 5 && !sending;

  async function send() {
    if (!canSend) return;

    const built = buildRequest(analysis, draft,language);
    if (!built.ok) {
      toast.error(built.message);
      return;
    }

    setSending(true);
    const outcome = await askQuestion({ ...built.request, question: trimmed });
    setSending(false);

    if (!outcome.ok) {
      toast.error(describeAnswerError(outcome.error, outcome.retryAfter));
      return;
    }

    const item: QaItem = {
      id: crypto.randomUUID(),
      question: trimmed,
      kind: outcome.reply.kind,
      text: outcome.reply.text,
    };
    onChange([item, ...items].slice(0, MAX_QA));
    setQuestion("");
  }

  async function copy(item: QaItem) {
    const ok = await copyText(item.text);
    if (!ok) {
      toast.error(t("copy.failed"));
      return;
    }
    toast.success(HAS_PLACEHOLDER.test(item.text) ? t("qa.copiedBrackets") : t("qa.copied"));
  }

  function remove(id: string) {
    onChange(items.filter((i) => i.id !== id));
  }

  return (
    <section className="mt-6">
      <h3 className="text-base font-semibold text-ink">{t("qa.title")}</h3>
      <p className="mt-1 text-sm text-muted">{t("qa.intro")}</p>

      <label htmlFor="qa-question" className="sr-only">
        {t("qa.label")}
      </label>
      <textarea
        id="qa-question"
        rows={3}
        maxLength={1500}
        value={question}
        disabled={sending}
        placeholder={t("qa.placeholder")}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            void send();
          }
        }}
        className="mt-3 w-full rounded-lg bg-paper p-3 text-ink outline-none ring-1 ring-line placeholder:text-faint focus:ring-ember disabled:opacity-60"
      />

      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-xs text-muted">
          {limit ? t("qa.limit", { max: limit.max, unit: t(`qa.${limit.unit}`) }) : ""}
        </p>
        <button
          type="button"
          onClick={send}
          disabled={!canSend}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-ember px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {sending ? (
            <Loader aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <SendHorizontal aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
          )}
          {sending ? t("qa.sending") : t("qa.send")}
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {items.map((item) => {
          const itemLimit = parseLimit(item.question);
          const size = itemLimit
            ? itemLimit.unit === "words"
              ? countWords(item.text)
              : item.text.length
            : 0;
          const over = itemLimit !== null && size > itemLimit.max;
          const declined = item.kind === "declined";

          return (
            <article
              key={item.id}
              className={`rounded-xl p-4 ring-1 ${
                declined ? "bg-warn/10 ring-warn/40" : "bg-paper/60 ring-line"
              }`}
            >
              <p className="line-clamp-3 text-xs text-muted" title={item.question}>
                {item.question}
              </p>
              {declined && (
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-warn-text">
                  {t("qa.declined")}
                </p>
              )}
              <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{highlight(item.text)}</p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                {over && itemLimit ? (
                  <p className="text-xs text-bad-text">
                    {t("qa.over", { max: itemLimit.max, unit: t(`qa.${itemLimit.unit}`) })}
                  </p>
                ) : (
                  <span />
                )}
                <div className="flex gap-1">
                  {!declined && (
                    <button
                      type="button"
                      onClick={() => copy(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-soft hover:bg-sunken"
                    >
                      <Copy aria-hidden="true" className="h-4 w-4" />
                      {t("qa.copy")}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    aria-label={t("qa.remove")}
                    className="rounded-lg p-2 text-muted hover:bg-sunken hover:text-ink"
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}