// Pure mapping from a verified Stripe subscription event to apply_stripe_subscription arguments.
// Shared by the webhook route and the staging payment check, so both exercise the same logic.
import { mapStripeStatus, parsePriceId } from "@/lib/billing";

const ORG = /^[0-9a-f-]{36}$/i;
const iso = (s?: number | null) => (s ? new Date(s * 1000).toISOString() : null);

type Period = { current_period_start?: number; current_period_end?: number };
type SubObject = Period & {
  id: string;
  status: string;
  customer: string | { id: string };
  metadata?: Record<string, string>;
  trial_end?: number | null;
  cancel_at_period_end?: boolean;
  items?: {
    data?: Array<
      Period & { price?: { lookup_key?: string | null; metadata?: Record<string, string> } }
    >;
  };
};
export type SubscriptionEvent = {
  id: string;
  type: string;
  created: number;
  data: { object: unknown };
};

export function subscriptionSyncArgs(event: SubscriptionEvent, env: "sandbox" | "live") {
  const s = event.data.object as SubObject;
  const orgId = s.metadata?.["orgId"];
  const item = s.items?.data?.[0];
  const price = parsePriceId(
    item?.price?.lookup_key ?? item?.price?.metadata?.["lovable_external_id"],
  );
  if (!orgId || !ORG.test(orgId) || !price) return null;
  const status =
    event.type === "customer.subscription.deleted" ? "canceled" : mapStripeStatus(s.status);
  return {
    _event_id: event.id,
    _env: env,
    _event_type: event.type,
    _event_at: iso(event.created),
    _org: orgId,
    _plan: price.plan,
    _cycle: price.cycle,
    _status: status,
    _customer: typeof s.customer === "string" ? s.customer : s.customer.id,
    _subscription: s.id,
    _period_start: iso(item?.current_period_start ?? s.current_period_start),
    _period_end: iso(item?.current_period_end ?? s.current_period_end),
    _trial_end: iso(s.trial_end),
    _cancel_at_end: !!s.cancel_at_period_end,
  };
}

/** Payment events that send money back to the customer; each one takes the paid credits back. */
export const REVERSAL_EVENTS = ["charge.refunded", "charge.dispute.created"] as const;
export const isReversalEvent = (type: string) =>
  (REVERSAL_EVENTS as readonly string[]).includes(type);

export type ChargeLike = {
  id?: unknown;
  amount?: unknown;
  amount_refunded?: unknown;
  customer?: unknown;
};
const refId = (v: unknown): string | null =>
  typeof v === "string"
    ? v
    : v && typeof v === "object" && typeof (v as { id?: unknown }).id === "string"
      ? (v as { id: string }).id
      : null;
const cents = (v: unknown): number | null =>
  typeof v === "number" && Number.isSafeInteger(v) && v >= 0 ? v : null;

/** The charge a reversal event is about: the event object itself for a refund, the referenced charge for a dispute. */
export function reversalChargeId(event: SubscriptionEvent): string | null {
  const o = event.data.object as { id?: unknown; charge?: unknown };
  return event.type === "charge.dispute.created" ? refId(o.charge) : refId(o.id);
}

/**
 * Pure mapping from a verified refund or dispute event to apply_stripe_payment_reversal arguments.
 * `charge` is the charge itself (for a dispute it is looked up at the provider, never taken from the caller).
 */
export function paymentReversalArgs(
  event: SubscriptionEvent,
  env: "sandbox" | "live",
  charge: ChargeLike,
) {
  if (!isReversalEvent(event.type)) return null;
  const id = refId(charge.id);
  const customer = refId(charge.customer);
  const amount = cents(charge.amount);
  const refunded = cents(charge.amount_refunded ?? 0);
  if (!id || !customer || !amount || refunded === null) return null;
  const disputed =
    event.type === "charge.dispute.created"
      ? cents((event.data.object as { amount?: unknown }).amount)
      : 0;
  if (disputed === null) return null;
  return {
    _event_id: event.id,
    _env: env,
    _event_type: event.type,
    _customer: customer,
    _charge: id,
    _charge_amount: amount,
    _reversed_amount: Math.min(amount, refunded + disputed),
  };
}
