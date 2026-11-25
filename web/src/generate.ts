import {
  GenerateResponse,
  Profile,
  emptyProfile,
  type GenerateRequest,
  type ProfileDraft,
} from "@jobsmith/shared";
import { type Analysis } from "./api";
import { waitText } from "./wait";
import { postWithPass } from "./http";

export function describeGenerateError(error: string, retryAfter?: number): string {
  switch (error) {
        case "too_many_requests":
      return `You're going a little fast. Try again in ${waitText(retryAfter)}.`;
    case "daily_limit":
      return `You've reached today's limit. Try again in ${waitText(retryAfter)}.`;
    case "invalid_request":
      return "Some details need fixing. Use Back to check each page.";
    case "not_enough_details":
      return "Add at least one job, school or project, so there is something to write from.";
    case "busy":
      return `Jobsmith is busy right now. Try again in about ${retryAfter ?? 30} seconds.`;
    case "write_failed":
      return "We couldn't write a good resume this time. Please try again.";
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

export function buildRequest(
  analysis: Analysis,
  draft: ProfileDraft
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