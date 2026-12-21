// Client-safe billing rules shared by checkout, webhook and tests.
// The four fixed plans, followed by the earlier names that existing records may still carry.
export const PAID_PLANS = [
  "essential",
  "growth",
  "pro",
  "business",
  "starter",
  "professional",
  "agency",
] as const;
export type PaidPlan = (typeof PAID_PLANS)[number];
/** The only plans that can be bought; earlier names stay readable for existing records but are never sold again. */
export const SELLABLE_PLANS = ["essential", "growth", "pro", "business"] as const;
export type SellablePlan = (typeof SELLABLE_PLANS)[number];
export const isSellablePlan = (k: string): k is SellablePlan =>
  (SELLABLE_PLANS as readonly string[]).includes(k);

/**
 * The amount the payment provider will charge must equal the listed price, in cents. A mismatch (an outdated
 * provider price, a changed list price) stops checkout instead of charging a customer something the site did not show.
 */
export function chargeMatchesListPrice(
  providerAmountCents: number | null | undefined,
  providerCurrency: string | null | undefined,
  listPriceEur: number | string | null | undefined,
): boolean {
  if (providerAmountCents == null || listPriceEur == null) return false;
  const list = Number(listPriceEur);
  if (!Number.isFinite(list) || list <= 0) return false;
  return (
    providerCurrency?.toLowerCase() === "eur" && providerAmountCents === Math.round(list * 100)
  );
}
export type BillingCycle = "monthly" | "yearly";
export type AppSubStatus = "trialing" | "active" | "past_due" | "canceled";

export function priceIdFor(plan: PaidPlan, cycle: BillingCycle): string {
  return `${plan}_${cycle}`;
}

export function parsePriceId(
  id: string | null | undefined,
): { plan: PaidPlan; cycle: BillingCycle } | null {
  const m = /^(essential|growth|pro|business|starter|professional|agency)_(monthly|yearly)$/.exec(
    id ?? "",
  );
  return m ? { plan: m[1] as PaidPlan, cycle: m[2] as BillingCycle } : null;
}

// Access only while Stripe says paid or trialing; a cancellation keeps "active" until the paid period ends.
export function mapStripeStatus(status: string): AppSubStatus {
  switch (status) {
    case "active":
      return "active";
    case "trialing":
      return "trialing";
    case "canceled":
    case "incomplete_expired":
      return "canceled";
    default:
      return "past_due";
  }
}

// Columns added by proposal 0095; optional because environments without it simply lack them.
export type StripeSubFields = {
  status?: string;
  provider?: string;
  stripe_customer_id?: string | null;
  payment_environment?: string | null;
  current_period_end?: string | null;
  cancel_at_period_end?: boolean | null;
};
