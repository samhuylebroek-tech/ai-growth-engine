// Signed inbound webhooks (proposal 0097). Pure helpers shared by the public route, the setup screen and tests.
// The database is the authority: it verifies the HMAC, timestamp window, duplicates and limits again.
import { z } from "zod";

export const WEBHOOK_TOOLS = ["zapier", "make", "n8n", "custom"] as const;
export type WebhookTool = (typeof WEBHOOK_TOOLS)[number];
export const MAX_BODY_BYTES = 16_384;
export const MAX_SKEW_SECONDS = 300;
export const TIMESTAMP_HEADER = "x-age-timestamp";
export const SIGNATURE_HEADER = "x-age-signature";

export const webhookPayloadSchema = z.object({
  event_id: z.string().regex(/^[A-Za-z0-9._:-]{1,120}$/),
  period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  value: z.number().finite(),
});
export type WebhookPayload = z.infer<typeof webhookPayloadSchema>;

const hex = (b: ArrayBuffer) =>
  [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
/** HMAC-SHA256 over "<timestamp>.<raw body>", lowercase hex — what senders put in X-AGE-Signature. */
export async function signWebhook(
  secret: string,
  timestamp: number,
  body: string,
): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(`${timestamp}.${body}`)));
}

export type HeaderCheck =
  { ok: true; timestamp: number; signature: string } | { ok: false; status: number; error: string };
/** Cheap checks before the database is asked: header shape, clock window and body size. */
export function checkDelivery(
  timestamp: string | null,
  signature: string | null,
  bodyBytes: number,
  nowSeconds = Math.floor(Date.now() / 1000),
): HeaderCheck {
  if (bodyBytes > MAX_BODY_BYTES) return { ok: false, status: 413, error: "body_too_large" };
  if (!timestamp || !/^\d{9,11}$/.test(timestamp))
    return { ok: false, status: 401, error: "missing_timestamp" };
  const sig = (signature ?? "").replace(/^sha256=/i, "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(sig)) return { ok: false, status: 401, error: "missing_signature" };
  const ts = Number(timestamp);
  if (Math.abs(nowSeconds - ts) > MAX_SKEW_SECONDS)
    return { ok: false, status: 401, error: "stale" };
  return { ok: true, timestamp: ts, signature: sig };
}

/** HTTP status for each database outcome; duplicates answer 200 so senders stop retrying. */
export const OUTCOME_STATUS: Record<string, number> = {
  created: 201,
  corrected: 200,
  unchanged: 200,
  duplicate: 200,
  conflict: 409,
  invalid: 422,
  bad_signature: 401,
  stale: 401,
  unknown: 404,
  rate_limited: 429,
  not_allowed: 403,
};
export const outcomeStatus = (s: string) => OUTCOME_STATUS[s] ?? 502;
