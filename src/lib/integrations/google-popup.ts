// Client-safe bridge: only the code and signed state, never provider credentials.
export const GOOGLE_RETURN_PATH = "/api/public/integrations/google/return";
export const GOOGLE_POPUP_MESSAGE = "upnova:google-return";
export type GooglePopupResult = { code?: string; state: string; error?: string };

export function googlePopupResult(
  event: Pick<MessageEvent, "origin" | "source" | "data">,
  popup: Window,
  origin: string,
  state: string,
): GooglePopupResult | null {
  if (event.source !== popup || event.origin !== origin) return null;
  const d: unknown = event.data;
  if (!d || typeof d !== "object") return null;
  const v = d as Record<string, unknown>;
  if (v["type"] !== GOOGLE_POPUP_MESSAGE || v["state"] !== state) return null;
  if (typeof v["error"] === "string") return { state, error: v["error"].slice(0, 200) };
  return typeof v["code"] === "string" && v["code"].length >= 4 && v["code"].length <= 2000
    ? { state, code: v["code"] }
    : null;
}

export function waitForGooglePopup(popup: Window, state: string): Promise<GooglePopupResult> {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      window.removeEventListener("message", onMessage);
      window.clearInterval(poll);
      window.clearTimeout(expiry);
    };
    const onMessage = (event: MessageEvent) => {
      const result = googlePopupResult(event, popup, window.location.origin, state);
      if (!result) return;
      cleanup();
      popup.close();
      resolve(result);
    };
    const poll = window.setInterval(() => {
      if (popup.closed) {
        cleanup();
        reject(new Error("Google window closed."));
      }
    }, 500);
    const expiry = window.setTimeout(() => {
      cleanup();
      popup.close();
      reject(new Error("Google connection expired."));
    }, 600_000);
    window.addEventListener("message", onMessage);
  });
}
