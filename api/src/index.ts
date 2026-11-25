import express from "express";
import cors from "cors";
import "dotenv/config";
import { GenerateRequest, GenerateResponse,FeedbackRequest, AnswerRequest, AnswerResponse} from "@jobsmith/shared";
import { getPool } from "./ai/keyPool.js";
import { AiBusyError } from "./ai/client.js";
import { analyzeJob, AnalysisError } from "./ai/analyze.js";
import { fetchPage, LinkError } from "./link/safeFetch.js";
import { extractJobText } from "./link/extract.js";
import { writeResume, WriteError } from "./ai/write.js";
import { answerQuestion, AnswerError } from "./ai/answer.js";
import helmet from "helmet";
import {
  analyzeGuards,
  answerGuards,
  generateGuards,
  globalLimiter,
  sessionLimiter,
  feedbackGuards
} from "./limits.js";
import { assertPassConfig, issuePass, requirePass } from "./pass.js";
import { verifyTurnstile } from "./turnstile.js";
import type {NextFunction, Request, Response} from "express";
import { statsHandler, track } from "./usage.js";
import { sendFeedback } from "./feedback.js";

assertPassConfig();
if (!process.env.TURNSTILE_SECRET_KEY) {
  throw new Error("TURNSTILE_SECRET_KEY is not set");
}

const app = express();

app.set("trust proxy", Number(process.env.TRUST_PROXY ?? 0));
app.use(helmet());
app.use(
  cors({
    origin: (process.env.CORS_ORIGIN ?? "http://localhost:5173")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  })
);
app.use(globalLimiter);
app.use(express.json({ limit: "100kb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/analyze", track("analyze"), requirePass, analyzeGuards, async (req: Request, res: Response) => {
  const body = req.body ?? {};

  try {
    let text = "";
        if (typeof body.url === "string" && body.url.trim()) {
      if (body.url.length > 2048) throw new LinkError("invalid_url");
      const { html } = await fetchPage(body.url.trim());
      text = extractJobText(html);
    } else if (typeof body.text === "string") {
      text = body.text.trim();
    }

    if (text.length < 50) {
      res.status(400).json({ error: "too_short" });
      return;
    }

    const result = await analyzeJob(text);
    if (result.kind !== "job_posting") {
      res.status(422).json({ error: result.kind });
      return;
    }
    res.json(result);
  } catch (err) {
    if (err instanceof LinkError) {
      res.status(422).json({ error: err.code });
      return;
    }
    if (err instanceof AiBusyError) {
      res.setHeader("Retry-After", String(err.retryAfter));
      res.status(503).json({ error: "busy", retryAfter: err.retryAfter });
      return;
    }
    if (err instanceof AnalysisError) {
      res.status(422).json({ error: "unreadable" });
      return;
    }
    console.error(err instanceof Error ? err.message : err);
    res.status(500).json({ error: "ai_failed" });
  }
});

app.post("/generate", track("generate"), requirePass, generateGuards, async (req: Request, res: Response) => {
  const parsed = GenerateRequest.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "invalid_request" });
    return;
  }

  const { profile } = parsed.data;
  if (profile.experience.length + profile.education.length + profile.projects.length === 0) {
    res.status(400).json({ error: "not_enough_details" });
    return;
  }

  try {
    const result = await writeResume(parsed.data);

    const checked = GenerateResponse.safeParse(result);
    if (!checked.success) {
      console.error("generate: the finished resume failed its own check");
      res.status(500).json({ error: "ai_failed" });
      return;
    }

    res.json(checked.data);
  } catch (err) {
    if (err instanceof AiBusyError) {
      res.setHeader("Retry-After", String(err.retryAfter));
      res.status(503).json({ error: "busy", retryAfter: err.retryAfter });
      return;
    }
    if (err instanceof WriteError) {
      res.status(422).json({ error: "write_failed" });
      return;
    }
    console.error(err instanceof Error ? err.message : err);
    res.status(500).json({ error: "ai_failed" });
  }
});

app.post("/answer", track("answer"), requirePass, answerGuards, async (req: Request, res: Response) => {
  const parsed = AnswerRequest.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "invalid_request" });
    return;
  }

  const { profile } = parsed.data;
  if (profile.experience.length + profile.education.length + profile.projects.length === 0) {
    res.status(400).json({ error: "not_enough_details" });
    return;
  }

  try {
    const result = await answerQuestion(parsed.data);

    const checked = AnswerResponse.safeParse(result);
    if (!checked.success) {
      console.error("answer: the finished answer failed its own check");
      res.status(500).json({ error: "ai_failed" });
      return;
    }

    res.json(checked.data);
  } catch (err) {
    if (err instanceof AiBusyError) {
      res.setHeader("Retry-After", String(err.retryAfter));
      res.status(503).json({ error: "busy", retryAfter: err.retryAfter });
      return;
    }
    if (err instanceof AnswerError) {
      res.status(422).json({ error: "answer_failed" });
      return;
    }
    console.error(err instanceof Error ? err.message : err);
    res.status(500).json({ error: "ai_failed" });
  }
});

app.post("/session", track("session"), sessionLimiter, async (req, res) => {
  const token = typeof req.body?.token === "string" ? req.body.token : "";
  if (token.length < 10 || token.length > 2048) {
    res.status(400).json({ error: "invalid_request" });
    return;
  }

  const outcome = await verifyTurnstile(token, req.ip);
  if (outcome === "unavailable") {
    res.status(503).json({ error: "check_unavailable" });
    return;
  }
  if (outcome === "failed") {
    res.status(403).json({ error: "bot_check_failed" });
    return;
  }

  res.json(issuePass());
});

app.post(
  "/feedback",
  track("feedback"),
  requirePass,
  feedbackGuards,
  async (req: Request, res: Response) => {
    const parsed = FeedbackRequest.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "invalid_request" });
      return;
    }

    const result = await sendFeedback(parsed.data, req.get("user-agent") ?? "");
    if (result === "unconfigured") {
      res.status(503).json({ error: "feedback_unavailable" });
      return;
    }
    if (result === "failed") {
      res.status(502).json({ error: "feedback_failed" });
      return;
    }
    res.json({ ok: true });
  }
);

if ((process.env.ADMIN_TOKEN ?? "").length >= 16) {
  app.get("/stats", statsHandler);
}

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "not_found" });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const type = (err as { type?: unknown } | null)?.type;
  if (type === "entity.too.large") {
    res.status(413).json({ error: "too_large" });
    return;
  }
  if (type === "entity.parse.failed") {
    res.status(400).json({ error: "invalid_request" });
    return;
  }
  console.error("unhandled error:", err instanceof Error ? err.message : "unknown");
  if (!res.headersSent) res.status(500).json({ error: "server_error" });
});

const port = Number(process.env.PORT) || 3001;
const server = app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
  console.log(
    [
      `AI keys: ${getPool().size}`,
      `write model: ${process.env.AI_WRITE_MODEL ? "separate" : "same as main"}`,
      `guard: ${process.env.WRITE_GUARD === "off" ? "off" : "on"}`,
      `feedback: ${process.env.RESEND_API_KEY && process.env.FEEDBACK_TO ? "on" : "off"}`,
      `stats: ${(process.env.ADMIN_TOKEN ?? "").length >= 16 ? "on" : "off"}`,
      `proxy hops: ${Number(process.env.TRUST_PROXY ?? 0)}`,
    ].join(" | ")
  );
});

function shutdown(signal: string): void {
  console.log(`${signal} received, finishing open requests...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 30_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (reason) => {
  console.error("unhandled rejection:", reason instanceof Error ? reason.message : "unknown");
});