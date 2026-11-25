import "dotenv/config";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const HOURS = Number(process.env.PASS_HOURS) > 0 ? Number(process.env.PASS_HOURS) : 24;

function secret(): string {
  const s = process.env.PASS_SECRET;
  if (!s || s.length < 32) {
    throw new Error("PASS_SECRET must be set to at least 32 characters");
  }
  return s;
}

export function assertPassConfig(): void {
  secret();
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function issuePass(): { pass: string; expiresAt: number } {
  const id = randomUUID();
  const expiresAt = Date.now() + HOURS * 60 * 60 * 1000;
  const payload = `${id}.${expiresAt}`;
  return { pass: `${payload}.${sign(payload)}`, expiresAt };
}

export function verifyPass(pass: string): { id: string } | null {
  const parts = pass.split(".");
  if (parts.length !== 3) return null;
  const [id, exp, sig] = parts;
  if (!/^[0-9a-f-]{36}$/.test(id) || !/^\d{10,15}$/.test(exp)) return null;
  if (Number(exp) <= Date.now()) return null;

  const expected = Buffer.from(sign(`${id}.${exp}`));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return { id };
}

export function requirePass(req: Request, res: Response, next: NextFunction): void {
  const header = req.get("x-pass") ?? "";
  const pass = header ? verifyPass(header) : null;
  if (!pass) {
    res.status(401).json({ error: "pass_required" });
    return;
  }
  res.locals.passId = pass.id;
  next();
}