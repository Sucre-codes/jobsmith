import { API_URL } from "./config";
import { getTurnstileToken } from "./turnstile";

const KEY = "jobsmith:pass";
const MARGIN_MS = 10 * 60 * 1000;

export class PassError extends Error {
  code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

function read(): string | null {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (
      typeof raw?.pass === "string" &&
      Number.isFinite(raw?.expiresAt) &&
      raw.expiresAt - Date.now() > MARGIN_MS
    ) {
      return raw.pass;
    }
  } catch {
    // Unreadable storage counts as no pass.
  }
  return null;
}

export function clearPass(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to do.
  }
}

export function hasValidPass(): boolean {
  return read() !== null;
}

export async function exchangeToken(token: string): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new PassError("network");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok || typeof data.pass !== "string") {
    throw new PassError(String(data.error ?? "bot_check_failed"));
  }

  try {
    localStorage.setItem(KEY, JSON.stringify({ pass: data.pass, expiresAt: data.expiresAt }));
  } catch {
    // Storage can be blocked. The pass still works for this request.
  }
  return data.pass;
}

async function fetchPass(): Promise<string> {
  let token: string;
  try {
    token = await getTurnstileToken();
  } catch {
    throw new PassError("bot_check_failed");
  }
  return exchangeToken(token);
}

let pending: Promise<string> | null = null;

export function getPass(): Promise<string> {
  const stored = read();
  if (stored) return Promise.resolve(stored);
  if (!pending) {
    pending = fetchPass().finally(() => {
      pending = null;
    });
  }
  return pending;
}