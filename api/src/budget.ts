import "dotenv/config";
import type { NextFunction, Request, Response } from "express";

const LIMIT =
  Number(process.env.GLOBAL_DAILY_UNITS) > 0 ? Number(process.env.GLOBAL_DAILY_UNITS) : 3000;

let day = "";
let used = 0;

function roll(): void {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    used = 0;
  }
}

function secondsToMidnight(): number {
  const now = new Date();
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(1, Math.ceil((next - now.getTime()) / 1000));
}

export function budget(weight: number) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    roll();
    if (used >= LIMIT) {
      const retryAfter = secondsToMidnight();
      res.setHeader("Retry-After", String(retryAfter));
      res.status(503).json({ error: "capacity", retryAfter });
      return;
    }
    res.on("finish", () => {
      if (res.statusCode < 400) {
        roll();
        used += weight;
      }
    });
    next();
  };
}

export function budgetStatus(): { limit: number; used: number } {
  roll();
  return { limit: LIMIT, used };
}