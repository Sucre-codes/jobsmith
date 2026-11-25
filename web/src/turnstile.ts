type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
  reset: (id?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let scriptReady: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!scriptReady) {
    scriptReady = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SCRIPT_SRC;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        scriptReady = null;
        reject(new Error("turnstile_script"));
      };
      document.head.appendChild(s);
    });
  }
  return scriptReady;
}

export async function loadTurnstileApi(): Promise<TurnstileApi> {
  await loadScript();
  const api = window.turnstile;
  if (!api) throw new Error("turnstile_script");
  return api;
}

export async function getTurnstileToken(): Promise<string> {
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
  if (!siteKey) throw new Error("turnstile_key");

  const api = await loadTurnstileApi();

  const box = document.createElement("div");
  box.style.cssText =
    "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:60";
  document.body.appendChild(box);

  return new Promise<string>((resolve, reject) => {
    let widget = "";
    let finished = false;

    const timer = window.setTimeout(() => {
      finish();
      reject(new Error("turnstile_timeout"));
    }, 90_000);

    function finish() {
      finished = true;
      window.clearTimeout(timer);
      try {
        if (widget) api.remove(widget);
      } catch {
        // The widget may already be gone.
      }
      box.remove();
    }

    widget = api.render(box, {
      sitekey: siteKey,
      appearance: "interaction-only",
      callback: (token: string) => {
        finish();
        resolve(token);
      },
      "error-callback": () => {
        finish();
        reject(new Error("turnstile_error"));
      },
    });

    if (finished && widget) api.remove(widget);
  });
}