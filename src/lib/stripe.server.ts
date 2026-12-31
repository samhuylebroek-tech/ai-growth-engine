import Stripe from "stripe";
import { safeEqual } from "@/lib/integrations/oauth";
import { readBoundedText } from "@/lib/request-limits";
const getEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`${key} is not configured`);
  return value;
};

export type StripeEnv = "sandbox" | "live";

const GATEWAY_STRIPE_BASE = "https://connector-gateway.lovable.dev/stripe";

export function getConnectionApiKey(env: StripeEnv): string {
  return env === "sandbox" ? getEnv("STRIPE_SANDBOX_API_KEY") : getEnv("STRIPE_LIVE_API_KEY");
}

// Routes api.stripe.com requests through the connector gateway.
export function createStripeClient(env: StripeEnv): Stripe {
  const connectionApiKey = getConnectionApiKey(env);
  const lovableApiKey = getEnv("LOVABLE_API_KEY");
  return new Stripe(connectionApiKey, {
    apiVersion: "2026-03-25.dahlia",
    httpClient: Stripe.createFetchHttpClient((input, init) => {
      const stripeUrl = input instanceof Request ? input.url : input.toString();
      const gatewayUrl = stripeUrl.replace("https://api.stripe.com", GATEWAY_STRIPE_BASE);
      return fetch(gatewayUrl, {
        ...init,
        headers: {
          ...Object.fromEntries(
            new Headers(
              init?.headers ?? (input instanceof Request ? input.headers : undefined),
            ).entries(),
          ),
          "X-Connection-Api-Key": connectionApiKey,
          "Lovable-API-Key": lovableApiKey,
        },
      });
    }),
  });
}

export function getStripeErrorMessage(error: unknown): string {
  if (error && typeof error === "object") {
    const e = error as {
      message?: string;
      type?: string;
      code?: string;
      decline_code?: string;
      param?: string;
      requestId?: string;
      raw?: {
        message?: string;
        type?: string;
        code?: string;
        decline_code?: string;
        param?: string;
        requestId?: string;
      };
    };
    const message = e.raw?.message ?? e.message;
    if (message) {
      const details = [
        e.raw?.type ?? e.type,
        e.raw?.code ?? e.code,
        e.raw?.decline_code ?? e.decline_code,
        e.raw?.param ?? e.param,
        e.raw?.requestId ?? e.requestId,
      ].filter(Boolean);
      // Details stay in the server log; the browser only gets a general message.
      console.error(`[payments] ${message}${details.length ? ` (${details.join(", ")})` : ""}`);
    }
  }
  return "The payment provider could not complete this request.";
}

/** Stripe events are small; a larger body can only be abuse. */
export const MAX_STRIPE_WEBHOOK_BYTES = 1_000_000;

export async function verifySignature(
  body: string,
  signature: string | null,
  secret: string,
  nowSec = Date.now() / 1000,
) {
  if (!signature || !body) throw new Error("Missing signature or body");
  let timestamp: string | undefined;
  const v1: string[] = [];
  for (const part of signature.split(",")) {
    const [key, value] = part.split("=", 2);
    if (key === "t") timestamp = value;
    if (key === "v1" && value) v1.push(value);
  }
  if (!timestamp || v1.length === 0) throw new Error("Invalid signature format");
  const sentAt = Number(timestamp);
  if (!Number.isFinite(sentAt) || Math.abs(nowSec - sentAt) > 300)
    throw new Error("Webhook timestamp too old");
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${timestamp}.${body}`),
  );
  const expected = Array.from(new Uint8Array(signed), (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  if (!v1.some((candidate) => safeEqual(candidate, expected)))
    throw new Error("Invalid webhook signature");
}

export async function verifyWebhook(
  req: Request,
  env: StripeEnv,
): Promise<{ id: string; type: string; created: number; data: { object: unknown } }> {
  const body = await readBoundedText(req, MAX_STRIPE_WEBHOOK_BYTES);
  if (body === null) throw new Error("Webhook body too large");
  const secret =
    env === "sandbox"
      ? getEnv("PAYMENTS_SANDBOX_WEBHOOK_SECRET")
      : getEnv("PAYMENTS_LIVE_WEBHOOK_SECRET");
  await verifySignature(body, req.headers.get("stripe-signature"), secret);
  return JSON.parse(body);
}
