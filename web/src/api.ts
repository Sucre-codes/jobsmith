import type { AnalysisResult } from "@jobsmith/shared";
import { postWithPass } from "./http";
import { errorMessage } from "./errors";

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

export function describeError(
  error: string,
  retryAfter?: number
): { message: string; suggestPaste: boolean } {
  return errorMessage(error, retryAfter, "analyze");
}