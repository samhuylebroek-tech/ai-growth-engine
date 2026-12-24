import { allowedRedirectOrigin, verifyState } from "./oauth";
import { GOOGLE_POPUP_MESSAGE, GOOGLE_RETURN_PATH } from "./google-popup";

export function configuredGoogleReturnResponse(request: Request): Promise<Response> {
  return googleReturnResponse(
    request,
    process.env["INTEGRATIONS_STATE_SECRET"],
    process.env["APP_PUBLIC_ORIGINS"],
  );
}

/** Public relay only: verifies signed state, never exchanges a code or reads private data. */
export async function googleReturnResponse(
  request: Request,
  secret: string | undefined,
  origins: string | undefined,
): Promise<Response> {
  const url = new URL(request.url);
  const signed = url.searchParams.get("state") ?? "";
  const headers: Record<string, string> = {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store",
    "referrer-policy": "no-referrer",
    "x-robots-tag": "noindex, nofollow",
  };
  const state = secret && signed.length <= 2000 ? await verifyState(secret, signed) : null;
  const origin = state && allowedRedirectOrigin(state.r, origins);
  if (
    !state ||
    !origin ||
    new URL(state.r).pathname !== GOOGLE_RETURN_PATH ||
    origin !== url.origin
  )
    return new Response("Invalid Google return. Close this window and start again.", {
      status: 400,
      headers,
    });
  const code = url.searchParams.get("code"),
    error = url.searchParams.get("error");
  if ((!code || code.length < 4 || code.length > 2000) && !error)
    return new Response("Missing Google return. Close this window and start again.", {
      status: 400,
      headers,
    });
  const data = JSON.stringify({
    type: GOOGLE_POPUP_MESSAGE,
    state: signed,
    ...(error ? { error: error.slice(0, 200) } : { code }),
  }).replace(/</g, "\\u003c");
  const nonce = crypto.randomUUID();
  headers["content-security-policy"] =
    `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`;
  headers["cross-origin-opener-policy"] = "unsafe-none";
  return new Response(
    `<!doctype html><html><head><meta charset="utf-8"><title>Upnova — Google</title></head><body><p>Return to Upnova to finish choosing your data source. / Ga terug naar Upnova om je gegevensbron te kiezen. / Revenez à Upnova pour choisir votre source.</p><script nonce="${nonce}">history.replaceState(null,"",location.pathname);if(window.opener){window.opener.postMessage(${data},${JSON.stringify(origin)});window.close();}</script></body></html>`,
    { headers },
  );
}
