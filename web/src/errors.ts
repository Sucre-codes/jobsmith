import i18n from "./i18n";

type Context = "analyze" | "generate" | "answer" | "feedback";

const tr = (key: string, options?: Record<string, unknown>): string =>
  (i18n.t as unknown as (k: string, o?: object) => string)(key, options);

const KEY: Record<string, string> = {
  too_short: "too_short",
  not_a_job: "not_a_job",
  job_list: "job_list",
  invalid_url: "invalid_url",
  too_large: "too_large",
  unreadable: "unreadable",
  blocked: "paste_instead",
  unreachable: "paste_instead",
  page_error: "paste_instead",
  not_html: "paste_instead",
  too_many_redirects: "paste_instead",
  bad_redirect: "paste_instead",
  no_text: "paste_instead",
  busy: "busy",
  too_many_requests: "too_many_requests",
  daily_limit: "daily_limit",
  capacity: "capacity",
  bot_check_failed: "bot_check_failed",
  pass_required: "bot_check_failed",
  check_unavailable: "check_unavailable",
  network: "network",
  not_enough_details: "not_enough_details",
  write_failed: "write_failed",
  answer_failed: "answer_failed",
  feedback_unavailable: "feedback_unavailable",
  feedback_failed: "feedback_failed",
};

const SUGGEST_PASTE = new Set([
  "blocked",
  "unreachable",
  "page_error",
  "not_html",
  "too_large",
  "too_many_redirects",
  "bad_redirect",
  "no_text",
]);

export function waitText(seconds?: number): string {
  const s = Math.max(1, Math.round(seconds ?? 60));
  if (s < 90) return tr("errors:wait.second", { count: s });
  const m = Math.round(s / 60);
  if (m < 90) return tr("errors:wait.minute", { count: m });
  return tr("errors:wait.hour", { count: Math.round(m / 60) });
}

export function errorMessage(
  code: string,
  retryAfter: number | undefined,
  context: Context
): { message: string; suggestPaste: boolean } {
  let key = KEY[code];
  if (!key && code === "invalid_request") {
    key = `invalid_${context === "analyze" ? "generate" : context}`;
  }
  return {
    message: tr(`errors:${key ?? "generic"}`, { wait: waitText(retryAfter) }),
    suggestPaste: SUGGEST_PASTE.has(code),
  };
}