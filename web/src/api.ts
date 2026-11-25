import type { AnalysisResult } from "@jobsmith/shared";
import { waitText } from "./wait";
import { postWithPass } from "./http";

import { API_URL } from "./config";

export { API_URL };

export type Analysis = Extract<AnalysisResult, { kind: "job_posting" }>;

export type AnalyzeOutcome =
  | { ok: true; analysis: Analysis }
  | { ok: false; error: string; retryAfter?: number };

export async function analyze(input: {
  text?: string;
  url?: string;
}): Promise<AnalyzeOutcome> {
  const reply = await postWithPass("/analyze", input, 60_000);
  if (reply.ok) return { ok: true, analysis: reply.data as unknown as Analysis };
  return {
    ok: false,
    error: String(reply.data.error ?? "failed"),
    retryAfter: typeof reply.data.retryAfter === "number" ? reply.data.retryAfter : undefined,
  };
}

const PASTE_INSTEAD =
  "This site doesn't allow automatic reading. Open the job, copy its description, and paste it here.";

export function describeError(
  error: string,
  retryAfter?: number
): { message: string; suggestPaste: boolean } {
  switch (error) {
    case "too_short":
      return { message: "That looks too short to be a job description. Paste the full posting.", suggestPaste: false };
    case "not_a_job":
      return { message: "That doesn't look like a job description. Paste the full text of one job posting.", suggestPaste: false };
          case "too_many_requests":
      return {
        message: `You're going a little fast. Try again in ${waitText(retryAfter)}.`,
        suggestPaste: false,
      };
    case "daily_limit":
      return {
        message: `You've reached today's limit for this step. Try again in ${waitText(retryAfter)}.`,
        suggestPaste: false,
      };
    case "job_list":
      return { message: "That page lists several jobs. Open the one you want, then paste its link or description.", suggestPaste: false };
    case "invalid_url":
      return { message: "That doesn't look like a valid link. Check it and try again.", suggestPaste: false };
    case "blocked":
    case "unreachable":
    case "page_error":
    case "not_html":
    case "too_large":
    case "too_many_redirects":
    case "bad_redirect":
    case "no_text":
      return { message: PASTE_INSTEAD, suggestPaste: true };
    case "busy":
      return { message: `Jobsmith is busy right now. Try again in about ${retryAfter ?? 30} seconds.`, suggestPaste: false };
    case "unreadable":
      return { message: "We couldn't make sense of that text. Try pasting the description again.", suggestPaste: false };
    case "network":
      return { message: "Can't reach the server. Check your connection and try again.", suggestPaste: false };
          case "bot_check_failed":
    case "pass_required":
      return {
        message: "We couldn't confirm you're a real person. Reload the page and try again.",
        suggestPaste: false,
      };
    case "check_unavailable":
      return {
        message: "The human check is unavailable right now. Try again in a moment.",
        suggestPaste: false,
      };
          case "capacity":
      return {
        message: `Jobsmith has reached its limit for today. Please try again in ${waitText(retryAfter)}.`,
        suggestPaste: false,
      };
          case "too_large":
      return {
        message: "That's too much text. Paste only the job description.",
        suggestPaste: false,
      };
    default:
      return { message: "Something went wrong. Please try again.", suggestPaste: false };
  }
}