import {
  GenerateResponse,
  Profile,
  emptyProfile,
  type GenerateRequest,
  type ProfileDraft,
  type ResumeLang
} from "@jobsmith/shared";
import { type Analysis } from "./api";
import { postWithPass } from "./http";
import { errorMessage } from "./errors";

export function describeGenerateError(error: string, retryAfter?: number): string {
  return errorMessage(error, retryAfter, "generate").message;
}

export function buildRequest(
  analysis: Analysis,
  draft: ProfileDraft,
  language: ResumeLang
): { ok: true; request: GenerateRequest } | { ok: false; message: string } {
  const source = draft as unknown as Record<string, unknown>;
  const copy: Record<string, unknown> = { ...emptyProfile(), basics: draft.basics };
  for (const f of analysis.fields) copy[f.key] = source[f.key];

  const parsed = Profile.safeParse(copy);
  if (!parsed.success) {
    return { ok: false, message: describeGenerateError("invalid_request") };
  }

  const profile = parsed.data;
  if (profile.experience.length + profile.education.length + profile.projects.length === 0) {
    return { ok: false, message: describeGenerateError("not_enough_details") };
  }

  const keywords = [...new Set(analysis.fields.flatMap((f) => f.options))].slice(0, 50);

  return {
    ok: true,
    request: {
      jobText: analysis.jobText,
      job: {
        title: analysis.title,
        company: analysis.company ?? "",
        roleType: analysis.roleType,
        keywords,
      },
      language,
      profile,
    },
  };
}

export type GenerateOutcome =
  | { ok: true; result: GenerateResponse }
  | { ok: false; error: string; retryAfter?: number };

export async function generate(request: GenerateRequest): Promise<GenerateOutcome> {
  const reply = await postWithPass("/generate", request, 90_000);
  if (reply.ok) {
    const parsed = GenerateResponse.safeParse(reply.data);
    if (parsed.success) return { ok: true, result: parsed.data };
    return { ok: false, error: "failed" };
  }
  return {
    ok: false,
    error: String(reply.data.error ?? "failed"),
    retryAfter: typeof reply.data.retryAfter === "number" ? reply.data.retryAfter : undefined,
  };
}