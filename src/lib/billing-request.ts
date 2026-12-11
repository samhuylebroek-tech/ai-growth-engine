import type { StripeEnv } from "./stripe.server";

/** Stable for one checkout attempt, including embedded-checkout retries. */
export function checkoutIdempotencyKey(
  environment: StripeEnv,
  orgId: string,
  requestKey: string,
  resource: "customer" | "session",
): string {
  return `ai-growth:checkout:${environment}:${orgId}:${requestKey}:${resource}`;
}
