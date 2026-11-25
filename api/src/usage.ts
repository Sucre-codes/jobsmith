import "dotenv/config";
import { AsyncLocalStorage } from "node:async_hooks";
import { timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { budgetStatus } from "./budget.js";
import { getPool } from "./ai/keyPool.js";

type Meter = { aiCalls: number; promptTokens: number; completionTokens: number };

type Bucket = {
  requests: number;
  ok: number;
  failed: number;
  totalMs: number;
  aiCalls: number;
  promptTokens: number;
  completionTokens: number;
  errors: Record<string, number>;
};

const meters = new AsyncLocalStorage<Meter>();
const LOG_ON = process.env.USAGE_LOG !== "off";

let day = "";
let buckets = new Map<string, Bucket>();

const toNumber = (v: unknown): number =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;

function rollDay(): void {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    buckets = new Map();
  }
}

function bucket(endpoint: string): Bucket {
  rollDay();
  let b = buckets.get(endpoint);
  if (!b) {
    b = {
      requests: 0,
      ok: 0,
      failed: 0,
      totalMs: 0,
      aiCalls: 0,
      promptTokens: 0,
      completionTokens: 0,
      errors: {},
    };
    buckets.set(endpoint, b);
  }
  return b;
}

export function recordAiCall(usage?: {
  prompt_tokens?: unknown;
  completion_tokens?: unknown;
}): void {
  const meter = meters.getStore();
  if (!meter) return;
  meter.aiCalls += 1;
  meter.promptTokens += toNumber(usage?.prompt_tokens);
  meter.completionTokens += toNumber(usage?.completion_tokens);
}

export function track(endpoint: string) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    const started = Date.now();
    const meter: Meter = { aiCalls: 0, promptTokens: 0, completionTokens: 0 };
    let errorCode: string | null = null;

    const originalJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      const code = (body as { error?: unknown } | null)?.error;
      if (typeof code === "string") errorCode = code;
      return originalJson(body);
    }) as typeof res.json;

    res.on("finish", () => {
      const ms = Date.now() - started;
      const status = res.statusCode;

      const b = bucket(endpoint);
      b.requests += 1;
      if (status < 400) {
        b.ok += 1;
      } else {
        b.failed += 1;
        const key = errorCode ?? `http_${status}`;
        b.errors[key] = (b.errors[key] ?? 0) + 1;
      }
      b.totalMs += ms;
      b.aiCalls += meter.aiCalls;
      b.promptTokens += meter.promptTokens;
      b.completionTokens += meter.completionTokens;

      if (LOG_ON) {
        const pass =
          typeof res.locals.passId === "string" ? res.locals.passId.slice(0, 8) : null;
        console.log(
          JSON.stringify({
            t: new Date().toISOString(),
            endpoint,
            status,
            error: errorCode,
            ms,
            aiCalls: meter.aiCalls,
            promptTokens: meter.promptTokens,
            completionTokens: meter.completionTokens,
            pass,
          })
        );
      }
    });

    meters.run(meter, next);
  };
}

export function statsHandler(req: Request, res: Response): void {
  const expected = Buffer.from(process.env.ADMIN_TOKEN ?? "");
  const given = Buffer.from(req.get("x-admin-token") ?? "");
  if (
    expected.length < 16 ||
    expected.length !== given.length ||
    !timingSafeEqual(expected, given)
  ) {
    res.status(404).json({ error: "not_found" });
    return;
  }

  rollDay();
  const priceIn = Number(process.env.PRICE_IN_PER_MTOK) || 0;
  const priceOut = Number(process.env.PRICE_OUT_PER_MTOK) || 0;
  const cost = (p: number, c: number) => Number(((p * priceIn + c * priceOut) / 1_000_000).toFixed(4));

  const endpoints: Record<string, unknown> = {};
  let aiCalls = 0;
  let prompt = 0;
  let completion = 0;

  for (const [name, b] of buckets) {
    endpoints[name] = {
      requests: b.requests,
      ok: b.ok,
      failed: b.failed,
      avgMs: b.requests ? Math.round(b.totalMs / b.requests) : 0,
      aiCalls: b.aiCalls,
      promptTokens: b.promptTokens,
      completionTokens: b.completionTokens,
      estimatedCostUsd: cost(b.promptTokens, b.completionTokens),
      errors: b.errors,
    };
    aiCalls += b.aiCalls;
    prompt += b.promptTokens;
    completion += b.completionTokens;
  }

  res.json({
    day,
    budget: budgetStatus(),
    keys: { total: getPool().size, available: getPool().available() },
    totals: {
      aiCalls,
      promptTokens: prompt,
      completionTokens: completion,
      estimatedCostUsd: cost(prompt, completion),
    },
    endpoints,
  });
}