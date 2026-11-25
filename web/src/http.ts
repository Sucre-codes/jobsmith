import { API_URL } from "./config";
import { PassError, clearPass, getPass } from "./pass";

export type Reply = { ok: boolean; status: number; data: Record<string, unknown> };

async function send(path: string, body: unknown, timeoutMs: number, pass: string): Promise<Reply> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Pass": pass },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, status: res.status, data };
}

export async function postWithPass(path: string, body: unknown, timeoutMs: number): Promise<Reply> {
  try {
    let reply = await send(path, body, timeoutMs, await getPass());
    if (reply.status === 401 && reply.data.error === "pass_required") {
      clearPass();
      reply = await send(path, body, timeoutMs, await getPass());
    }
    return reply;
  } catch (err) {
    if (err instanceof PassError) {
      return { ok: false, status: 403, data: { error: err.code } };
    }
    return { ok: false, status: 0, data: { error: "network" } };
  }
}