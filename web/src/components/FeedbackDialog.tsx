import { useEffect, useRef, useState } from "react";
import { Send, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { FEEDBACK_CATEGORIES } from "@jobsmith/shared";
import { describeFeedbackError, sendFeedback } from "../feedback";
import { useToast } from "../toast";

type Category = (typeof FEEDBACK_CATEGORIES)[number];

type Props = {
  open: boolean;
  onClose: () => void;
  getScreen: () => string;
};

export default function FeedbackDialog({ open, onClose, getScreen }: Props) {
  const { t } = useTranslation("results");
  const toast = useToast();
  const ref = useRef<HTMLDialogElement>(null);
  const [category, setCategory] = useState<Category>("idea");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const trimmed = message.trim();
  const canSend = trimmed.length >= 10 && !sending;

  async function send() {
    if (!canSend) return;
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) {
      toast.error(t("feedback.badEmail"));
      return;
    }

    setSending(true);
    const outcome = await sendFeedback({
      category,
      message: trimmed,
      email: email.trim(),
      screen: getScreen(),
      viewport: `${window.innerWidth}x${window.innerHeight}`,
    });
    setSending(false);

    if (!outcome.ok) {
      toast.error(describeFeedbackError(outcome.error, outcome.retryAfter));
      return;
    }

    toast.success(t("feedback.thanks"));
    setMessage("");
    setEmail("");
    onClose();
  }

  const field =
    "w-full rounded-lg bg-paper text-sm text-ink outline-none ring-1 ring-line placeholder:text-faint focus:ring-ember disabled:opacity-60";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-[min(92vw,30rem)] rounded-2xl bg-surface p-0 text-ink backdrop:bg-black/70"
    >
      <div className="flex items-center justify-between px-5 pt-4">
        <h2 className="text-lg font-semibold text-ink">{t("feedback.title")}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("feedback.close")}
          className="rounded-lg p-1.5 text-muted hover:bg-sunken hover:text-ink"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-col gap-4 p-5">
        <div
          className="grid grid-cols-3 gap-2"
          role="radiogroup"
          aria-label={t("feedback.kindLabel")}
        >
          {FEEDBACK_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={category === c}
              onClick={() => setCategory(c)}
              className={`rounded-lg px-2 py-2 text-xs ${
                category === c ? "bg-ember text-white" : "bg-sunken text-soft"
              }`}
            >
              {t(`feedback.${c}`)}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="fb-message" className="mb-1 block text-sm font-medium text-ink">
            {t("feedback.message")}
          </label>
          <textarea
            id="fb-message"
            rows={5}
            maxLength={2000}
            value={message}
            disabled={sending}
            placeholder={t("feedback.messagePlaceholder")}
            onChange={(e) => setMessage(e.target.value)}
            className={`${field} p-3`}
          />
        </div>

        <div>
          <label htmlFor="fb-email" className="mb-1 block text-sm font-medium text-ink">
            {t("feedback.email")}
          </label>
          <input
            id="fb-email"
            type="email"
            maxLength={200}
            value={email}
            disabled={sending}
            placeholder={t("feedback.emailPlaceholder")}
            onChange={(e) => setEmail(e.target.value)}
            className={`${field} px-3 py-2.5`}
          />
        </div>

        <button
          type="button"
          onClick={send}
          disabled={!canSend}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-ember py-2.5 font-semibold text-white disabled:opacity-50"
        >
          <Send aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
          {sending ? t("feedback.sending") : t("feedback.send")}
        </button>
      </div>
    </dialog>
  );
}