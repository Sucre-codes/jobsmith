import { useEffect, useRef, useState } from "react";
import { Send, X } from "lucide-react";
import { FEEDBACK_CATEGORIES } from "@jobsmith/shared";
import { describeFeedbackError, sendFeedback } from "../feedback";
import { useToast } from "../toast";

type Category = (typeof FEEDBACK_CATEGORIES)[number];

const LABELS: Record<Category, string> = {
  bug: "Something's broken",
  idea: "An idea",
  other: "Something else",
};

type Props = {
  open: boolean;
  onClose: () => void;
  screen: string;
};

export default function FeedbackDialog({ open, onClose, screen }: Props) {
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
      toast.error("Check your email address, or leave it empty.");
      return;
    }

    setSending(true);
    const outcome = await sendFeedback({
      category,
      message: trimmed,
      email: email.trim(),
      screen,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
    });
    setSending(false);

    if (!outcome.ok) {
      toast.error(describeFeedbackError(outcome.error, outcome.retryAfter));
      return;
    }

    toast.success("Thank you! Your feedback was sent.");
    setMessage("");
    setEmail("");
    onClose();
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-[min(92vw,30rem)] rounded-2xl bg-slate-800 p-0 text-slate-100 backdrop:bg-black/70"
    >
      <div className="flex items-center justify-between px-5 pt-4">
        <h2 className="text-lg font-semibold text-white">Send feedback</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-col gap-4 p-5">
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Kind of feedback">
          {FEEDBACK_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={category === c}
              onClick={() => setCategory(c)}
              className={`rounded-lg px-2 py-2 text-xs ${
                category === c ? "bg-indigo-500 text-white" : "bg-slate-700 text-slate-200"
              }`}
            >
              {LABELS[c]}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="fb-message" className="mb-1 block text-sm font-medium text-slate-200">
            Your message
          </label>
          <textarea
            id="fb-message"
            rows={5}
            maxLength={2000}
            value={message}
            disabled={sending}
            placeholder="Tell us what happened or what would make Jobsmith better. Please don't include passwords or private details."
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-lg bg-slate-900 p-3 text-sm text-slate-100 outline-none ring-1 ring-slate-700 focus:ring-indigo-500 disabled:opacity-60"
          />
        </div>

        <div>
          <label htmlFor="fb-email" className="mb-1 block text-sm font-medium text-slate-200">
            Your email (optional)
          </label>
          <input
            id="fb-email"
            type="email"
            maxLength={200}
            value={email}
            disabled={sending}
            placeholder="Only if you'd like a reply"
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg bg-slate-900 px-3 py-2.5 text-sm text-slate-100 outline-none ring-1 ring-slate-700 focus:ring-indigo-500 disabled:opacity-60"
          />
        </div>

        <button
          type="button"
          onClick={send}
          disabled={!canSend}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-500 py-2.5 font-semibold text-white disabled:opacity-50"
        >
          <Send aria-hidden="true" className="h-4 w-4" />
          {sending ? "Sending..." : "Send feedback"}
        </button>
      </div>
    </dialog>
  );
}