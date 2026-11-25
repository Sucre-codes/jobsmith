import { AnswerResponse, type AnswerRequest } from "@jobsmith/shared";
import { postWithPass } from "./http";
import { waitText } from "./wait"

export type AnswerOutcome =
  | { ok: true; reply: AnswerResponse }
  | { ok: false; error: string; retryAfter?: number };

export function describeAnswerError(error: string, retryAfter?: number): string {
  switch (error) {
    case "too_many_requests":
      return `You're going a little fast. Try again in ${waitText(retryAfter)}.`;
    case "daily_limit":
      return `You've reached today's limit. Try again in ${waitText(retryAfter)}.`;
    case "invalid_request":
      return "Check the question and your details, then try again.";
    case "not_enough_details":
      return "Add at least one job, school or project first.";
    case "busy":
      return `Jobsmith is busy right now. Try again in about ${retryAfter ?? 30} seconds.`;
    case "answer_failed":
      return "We couldn't write a good answer this time. Please try again.";
    case "network":
      return "Can't reach the server. Check your connection and try again.";
          case "bot_check_failed":
    case "pass_required":
      return "We couldn't confirm you're a real person. Reload the page and try again.";
    case "check_unavailable":
      return "The human check is unavailable right now. Try again in a moment.";
        case "capacity":
      return `Jobsmith has reached its limit for today. Please try again in ${waitText(retryAfter)}.`;
      default:
      return "Something went wrong. Please try again.";
  }
}

export async function askQuestion(request: AnswerRequest): Promise<AnswerOutcome> {
  const reply = await postWithPass("/answer", request, 60_000);
  if (reply.ok) {
    const parsed = AnswerResponse.safeParse(reply.data);
    if (parsed.success) return { ok: true, reply: parsed.data };
    return { ok: false, error: "failed" };
  }
  return {
    ok: false,
    error: String(reply.data.error ?? "failed"),
    retryAfter: typeof reply.data.retryAfter === "number" ? reply.data.retryAfter : undefined,
  };
}