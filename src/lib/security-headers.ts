// Browser security headers for every response (pure, unit tested in src/test/security-headers.test.ts).
// Public hosts (the custom domain and the published address) get the full set, including a content
// security policy and a framing ban. Local and Lovable preview hosts skip the policy and the framing ban,
// because the editor shows the preview inside a frame and adds its own tooling scripts there; they are
// never the address customers use. The host comes from the request URL, never from a forwarded header.

const PREVIEW_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const LIVE_PREVIEW_SUFFIXES = [".lovableproject.com", ".lovableproject-dev.com"];
const STATIC_PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const DEV_PROJECT_LABEL = /^project--[0-9a-f-]{36}-dev$/;
const BRANDED_LIVE_LABEL = /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/;

export type HostKind = "local" | "preview" | "public";

export function hostKind(hostname: string): HostKind {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1")
    return "local";
  if (LIVE_PREVIEW_SUFFIXES.some((suffix) => host.endsWith(suffix))) return "preview";
  const suffix = PREVIEW_SUFFIXES.find((s) => host.endsWith(s));
  if (!suffix) return "public";
  const labels = host.slice(0, -suffix.length).split(".");
  const first = labels[0] ?? "";
  if (labels.length === 1 && (STATIC_PREVIEW_LABEL.test(first) || DEV_PROJECT_LABEL.test(first)))
    return "preview";
  if (labels.length === 2 && (STATIC_PREVIEW_LABEL.test(first) || BRANDED_LIVE_LABEL.test(first)))
    return "preview";
  return "public";
}

/** Origin of the backend the browser talks to, or null when the setting is missing or not HTTPS. */
function backendOrigin(url: string | undefined): { https: string; wss: string } | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    return { https: parsed.origin, wss: `wss://${parsed.host}` };
  } catch {
    return null;
  }
}

export function contentSecurityPolicy(backendUrl: string | undefined): string {
  const backend = backendOrigin(backendUrl);
  const connect = [
    "'self'",
    ...(backend ? [backend.https, backend.wss] : []),
    "https://api.stripe.com",
  ];
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    // Inline scripts are the server-rendered startup data; the only remote script host is the payment provider.
    // No wildcard hosting domains: anyone can publish an app on those, so they would undo the restriction.
    "script-src 'self' 'unsafe-inline' https://js.stripe.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob:",
    `connect-src ${connect.join(" ")}`,
    "frame-src https://js.stripe.com https://hooks.stripe.com https://checkout.stripe.com",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "upgrade-insecure-requests",
  ].join("; ");
}

export function securityHeaders(
  hostname: string,
  backendUrl: string | undefined,
): Record<string, string> {
  const kind = hostKind(hostname);
  const headers: Record<string, string> = {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy":
      "camera=(), microphone=(), geolocation=(), usb=(), serial=(), bluetooth=(), browsing-topics=()",
    "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
    "X-Permitted-Cross-Domain-Policies": "none",
  };
  if (kind !== "local") headers["Strict-Transport-Security"] = "max-age=31536000";
  if (kind === "public") {
    headers["Content-Security-Policy"] = contentSecurityPolicy(backendUrl);
    headers["X-Frame-Options"] = "DENY";
  }
  return headers;
}
