import { AnswerResponse, type AnswerRequest } from "@jobsmith/shared";
import { postWithPass } from "./http";
import { errorMessage } from "./errors";

export type AnswerOutcome =
  | { ok: true; reply: AnswerResponse }
  | { ok: false; error: string; retryAfter?: number };

export function describeAnswerError(error: string, retryAfter?: number): string {
  return errorMessage(error, retryAfter, "answer").message;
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