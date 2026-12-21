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
