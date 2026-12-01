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
