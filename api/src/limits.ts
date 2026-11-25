import "dotenv/config";
import type { Request, RequestHandler, Response } from "express";
import { rateLimit } from "express-rate-limit";
import { budget } from "./budget.js";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

function num(name: string, fallback: number): number {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

const byPass = (_req: Request, res: Response): string => String(res.locals.passId ?? "none");

function limiter(options: {
  windowMs: number;
  limit: number;
  error: "too_many_requests" | "daily_limit";
  countFailed: boolean;
    by?: "pass" | "all";
}) {
  return rateLimit({
    windowMs: options.windowMs,
    limit: options.limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skipFailedRequests: !options.countFailed,
       ...(options.by === "pass"
      ? { keyGenerator: byPass }
      : options.by === "all"
        ? { keyGenerator: () => "all" }
        : {}),
    handler: (req:Request, res:Response) => {
      const info = (req as unknown as { rateLimit?: { resetTime?: Date } }).rateLimit;
      const resetAt = info?.resetTime?.getTime() ?? Date.now() + options.windowMs;
      const retryAfter = Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));
      res.setHeader("Retry-After", String(retryAfter));
      res.status(429).json({ error: options.error, retryAfter });
    },
  });
}

export const globalLimiter = limiter({
  windowMs: MINUTE,
  limit: num("LIMIT_GLOBAL_PER_MIN", 120),
  error: "too_many_requests",
  countFailed: true,
});

export const sessionLimiter = limiter({
  windowMs: 60 * MINUTE,
  limit: num("LIMIT_SESSION_PER_HOUR", 20),
  error: "too_many_requests",
  countFailed: true,
});

const ipBurst = limiter({
  windowMs: 10 * MINUTE,
  limit: num("LIMIT_IP_PER_10MIN", 150),
  error: "too_many_requests",
  countFailed: true,
});

const ipDaily = limiter({
  windowMs: DAY,
  limit: num("IP_DAILY_CEILING", 500),
  error: "daily_limit",
  countFailed: false,
});

const passBurst = limiter({
  windowMs: 10 * MINUTE,
  limit: num("LIMIT_AI_PER_10MIN", 40),
  error: "too_many_requests",
  countFailed: true,
  by: "pass",
});

const dailyAnalyze = limiter({
  windowMs: DAY,
  limit: num("DAILY_ANALYZE", 60),
  error: "daily_limit",
  countFailed: false,
  by: "pass",
});

const dailyGenerate = limiter({
  windowMs: DAY,
  limit: num("DAILY_GENERATE", 40),
  error: "daily_limit",
  countFailed: false,
  by: "pass",
});

const dailyAnswer = limiter({
  windowMs: DAY,
  limit: num("DAILY_ANSWER", 150),
  error: "daily_limit",
  countFailed: false,
  by: "pass",
});

export const analyzeGuards: RequestHandler[] = [
  budget(1),
  ipBurst,
  ipDaily,
  passBurst,
  dailyAnalyze,
];

export const generateGuards: RequestHandler[] = [
  budget(3),
  ipBurst,
  ipDaily,
  passBurst,
  dailyGenerate,
];

export const answerGuards: RequestHandler[] = [
  budget(1),
  ipBurst,
  ipDaily,
  passBurst,
  dailyAnswer,
];

const feedbackTotal = limiter({
  windowMs: DAY,
  limit: num("FEEDBACK_TOTAL_PER_DAY", 80),
  error: "daily_limit",
  countFailed: false,
  by: "all",
});

const feedbackIp = limiter({
  windowMs: DAY,
  limit: num("FEEDBACK_IP_PER_DAY", 20),
  error: "daily_limit",
  countFailed: false,
});

const feedbackPass = limiter({
  windowMs: 60 * MINUTE,
  limit: num("FEEDBACK_PER_HOUR", 5),
  error: "too_many_requests",
  countFailed: false,
  by: "pass",
});

export const feedbackGuards: RequestHandler[] = [feedbackTotal, feedbackIp, feedbackPass];