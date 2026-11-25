import type { FeedbackRequest } from "@jobsmith/shared";
import { postWithPass } from "./http";
import { waitText } from "./wait";

export type FeedbackOutcome =
  | { ok: true }
  | { ok: false; error: string; retryAfter?: number };

export async function sendFeedback(input: FeedbackRequest): Promise<FeedbackOutcome> {
  const reply = await postWithPass("/feedback", input, 20_000);
  if (reply.ok) return { ok: true };
  return {
    ok: false,
    error: String(reply.data.error ?? "failed"),
    retryAfter: typeof reply.data.retryAfter === "number" ? reply.data.retryAfter : undefined,
  };
}

export function describeFeedbackError(error: string, retryAfter?: number): string {
  switch (error) {
    case "invalid_request":
      return "Please write at least 10 characters, and check your email address if you added one.";
    case "feedback_unavailable":
      return "Feedback isn't available right now. Please try again later.";
    case "feedback_failed":
      return "We couldn't send your message. Please try again.";
    case "too_many_requests":
    case "daily_limit":
      return `You've sent a lot of feedback. Please try again in ${waitText(retryAfter)}.`;
    case "bot_check_failed":
    case "pass_required":
      return "We couldn't confirm you're a real person. Reload the page and try again.";
    case "check_unavailable":
      return "The human check is unavailable right now. Try again in a moment.";
    case "network":
      return "Can't reach the server. Check your connection and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}