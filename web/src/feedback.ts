import type { FeedbackRequest } from "@jobsmith/shared";
import { postWithPass } from "./http";
import { errorMessage } from "./errors";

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
  return errorMessage(error, retryAfter, "feedback").message;
}