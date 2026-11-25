import "dotenv/config";
import type { FeedbackRequest } from "@jobsmith/shared";

export type SendResult = "ok" | "unconfigured" | "failed";

const oneLine = (s: string, max: number): string => s.replace(/\s+/g, " ").trim().slice(0, max);

export async function sendFeedback(fb: FeedbackRequest, userAgent: string): Promise<SendResult> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.FEEDBACK_TO;
  if (!key || !to) return "unconfigured";

  const from = process.env.FEEDBACK_FROM || "Jobsmith <onboarding@resend.dev>";
  const label = fb.category.charAt(0).toUpperCase() + fb.category.slice(1);

  const text = [
    `Category: ${label}`,
    `Screen: ${oneLine(fb.screen, 40) || "unknown"}`,
    `Window: ${fb.viewport || "unknown"}`,
    `Browser: ${oneLine(userAgent, 200) || "unknown"}`,
    `Reply to: ${fb.email || "(none given)"}`,
    `Time: ${new Date().toISOString()}`,
    "",
    fb.message,
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `[Jobsmith] ${label}: ${oneLine(fb.message, 60)}`,
        text,
        ...(fb.email ? { reply_to: [fb.email] } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 200);
      console.error(`feedback email rejected (${res.status}): ${detail}`);
      return "failed";
    }
    return "ok";
  } catch {
    return "failed";
  }
}