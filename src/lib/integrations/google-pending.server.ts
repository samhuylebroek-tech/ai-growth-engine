// Short-lived, authenticated encrypted cookie. Refresh tokens never reach browser JavaScript.
import { z } from "zod";
import { b64url, type GoogleState } from "./oauth";
import { googleConnector } from "./google-properties";

export const pendingGoogleSchema = z.object({
  state: z.object({
    u: z.string().min(1),
    w: z.string().min(1),
    c: googleConnector,
    p: z.string(),
    r: z.string().url(),
    e: z.number().finite(),
    n: z.string().min(1),
  }),
  refreshToken: z.string().min(1).max(2048),
  scopes: z.array(z.string().max(200)).max(20),
});
export type PendingGoogle = { state: GoogleState; refreshToken: string; scopes: string[] };
const bytes = (s: string) =>
  Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
async function key(secret: string) {
  if (secret.length < 32) throw new Error("Google connection verification is not configured.");
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`google-pending-v1:${secret}`),
  );
  return crypto.subtle.importKey("raw", hash, "AES-GCM", false, ["encrypt", "decrypt"]);
}
export async function sealPendingGoogle(secret: string, pending: PendingGoogle): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await key(secret),
    new TextEncoder().encode(JSON.stringify(pendingGoogleSchema.parse(pending))),
  );
  const cookie = `${b64url(iv)}.${b64url(new Uint8Array(encrypted))}`;
  if (cookie.length > 3800)
    throw new Error("Google connection could not be retained. Start again.");
  return cookie;
}
export async function openPendingGoogle(
  secret: string,
  cookie: string | undefined,
  userId: string,
  now = Date.now(),
): Promise<PendingGoogle | null> {
  if (!cookie || cookie.length > 3800) return null;
  try {
    const [iv, cipher, extra] = cookie.split(".");
    if (!iv || !cipher || extra !== undefined) return null;
    const plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: bytes(iv) },
      await key(secret),
      bytes(cipher),
    );
    const parsed = pendingGoogleSchema.parse(JSON.parse(new TextDecoder().decode(plaintext)));
    return parsed.state.u === userId && parsed.state.e >= now && parsed.state.e <= now + 600_000
      ? parsed
      : null;
  } catch {
    return null;
  }
}
