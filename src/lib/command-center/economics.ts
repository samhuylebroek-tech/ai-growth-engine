// Unit economics for the owner command center. Pure functions over figures the server already read: nothing here
// changes a price, a limit or a customer. Amounts are EUR excluding VAT.

/** Gross-margin thresholds from the commercial strategy: aim for 80% or more, never below 75%, critical below 65%. */
export const MARGIN_TARGETS = { target: 0.8, minimum: 0.75, critical: 0.65 } as const;
export type MarginTargets = { target: number; minimum: number; critical: number };

/** Fewer recorded AI requests than this says too little about a customer's or plan's real cost. */
export const MIN_CALLS_FOR_MARGIN = 20;

export type MarginStatus = "healthy" | "below_target" | "warning" | "critical" | "insufficient";

/** Share of revenue left after cost, or null when there is no revenue to compare with. */
export function grossMargin(revenue: number, cost: number): number | null {
  if (!Number.isFinite(revenue) || !Number.isFinite(cost) || revenue <= 0) return null;
  return (revenue - cost) / revenue;
}

export function marginStatus(
  f: { revenue: number; cost: number; calls: number },
  targets: MarginTargets = MARGIN_TARGETS,
  minCalls = MIN_CALLS_FOR_MARGIN,
): MarginStatus {
  const m = grossMargin(f.revenue, f.cost);
  // No revenue or too few requests: say so instead of showing a margin that looks like knowledge.
  if (m === null || f.calls < minCalls) return "insufficient";
  if (m < targets.critical) return "critical";
  if (m < targets.minimum) return "warning";
  if (m < targets.target) return "below_target";
  return "healthy";
}

/** Monthly recurring revenue of one subscription: only a paid, active plan counts; a yearly price is spread over 12 months. */
export function monthlyRevenue(
  status: string | null | undefined,
  cycle: string | null | undefined,
  plan: { price_monthly_eur: number | null; price_yearly_eur: number | null } | undefined,
): number {
  if (status !== "active" || !plan) return 0;
  if (cycle === "yearly") return Number(plan.price_yearly_eur ?? 0) / 12;
  return Number(plan.price_monthly_eur ?? 0);
}

export type CustomerFigures = {
  id: string;
  plan: string | null;
  subStatus: string | null;
  trialEndsAt: string | null;
  mrr: number;
  aiCost30d: number;
  aiCalls30d: number;
  credits30d: number;
  creditsMonth: number;
  allowance: number;
};

export type PlanEconomics = {
  plan: string;
  customers: number;
  paying: number;
  revenue: number;
  cost: number;
  calls: number;
  credits: number;
  margin: number | null;
  status: MarginStatus;
  costPerCredit: number | null;
};

/** Revenue, cost and margin per plan, from the paying customers of that plan only. */
export function planEconomics(
  rows: readonly CustomerFigures[],
  targets: MarginTargets = MARGIN_TARGETS,
): PlanEconomics[] {
  const by = new Map<string, PlanEconomics>();
  for (const r of rows) {
    const key = r.plan ?? "none";
    const p = by.get(key) ?? {
      plan: key,
      customers: 0,
      paying: 0,
      revenue: 0,
      cost: 0,
      calls: 0,
      credits: 0,
      margin: null,
      status: "insufficient" as MarginStatus,
      costPerCredit: null,
    };
    p.customers += 1;
    if (r.mrr > 0) {
      p.paying += 1;
      p.revenue += r.mrr;
      p.cost += r.aiCost30d;
      p.calls += r.aiCalls30d;
      p.credits += r.credits30d;
    }
    by.set(key, p);
  }
  return [...by.values()].map((p) => ({
    ...p,
    margin: grossMargin(p.revenue, p.cost),
    status: marginStatus(p, targets),
    costPerCredit: p.credits > 0 ? p.cost / p.credits : null,
  }));
}

/** Measured provider cost of one credit across every recorded request, or null when nothing was recorded. */
export function costPerCredit(rows: readonly CustomerFigures[]): number | null {
  let cost = 0;
  let credits = 0;
  for (const r of rows) {
    cost += r.aiCost30d;
    credits += r.credits30d;
  }
  return credits > 0 ? cost / credits : null;
}

export type Simulation = {
  cost: number;
  margin: number | null;
  status: MarginStatus;
  /** Lowest monthly price that still reaches the target margin at this usage. */
  minPriceForTarget: number;
  /** Most credits a customer could fully use while the price still reaches the target margin; null without a credit cost. */
  maxCreditsForTarget: number | null;
};

/** What-if for one plan. A calculation for the owner to read; it never writes anything. */
export function simulatePlan(
  i: {
    priceMonthly: number;
    monthlyCredits: number;
    costPerCredit: number;
    /** Share of the included credits a customer really uses, 0..1. */
    utilisation: number;
    otherCostPerCustomer: number;
  },
  targets: MarginTargets = MARGIN_TARGETS,
): Simulation {
  const use = Math.min(1, Math.max(0, i.utilisation));
  const cost =
    Math.max(0, i.monthlyCredits) * use * Math.max(0, i.costPerCredit) +
    Math.max(0, i.otherCostPerCustomer);
  const margin = grossMargin(i.priceMonthly, cost);
  const room = i.priceMonthly * (1 - targets.target) - Math.max(0, i.otherCostPerCustomer);
  return {
    cost,
    margin,
    status: marginStatus({ revenue: i.priceMonthly, cost, calls: Infinity }, targets),
    minPriceForTarget: cost / (1 - targets.target),
    maxCreditsForTarget:
      i.costPerCredit > 0 ? Math.max(0, Math.floor(room / i.costPerCredit + 1e-9)) : null,
  };
}

/** Highest of the 50 / 80 / 100% marks a customer's credit use has reached this month, or null below 50%. */
export function creditAlertLevel(used: number, allowance: number): 50 | 80 | 100 | null {
  if (!(allowance > 0) || !(used > 0)) return null;
  const share = used / allowance;
  if (share >= 1) return 100;
  if (share >= 0.8) return 80;
  if (share >= 0.5) return 50;
  return null;
}

export type AttentionKind =
  | "trial_ending"
  | "trial_ended"
  | "past_due"
  | "credits_80"
  | "credits_100"
  | "margin_warning"
  | "margin_critical";

/** Customers the owner should look at, most urgent first. Signals only: nothing is changed automatically. */
export function attentionList(
  rows: readonly CustomerFigures[],
  now: Date,
  targets: MarginTargets = MARGIN_TARGETS,
): { kind: AttentionKind; id: string }[] {
  const out: { kind: AttentionKind; id: string }[] = [];
  const soon = now.getTime() + 3 * 864e5;
  for (const r of rows) {
    if (r.subStatus === "past_due") out.push({ kind: "past_due", id: r.id });
    if (r.subStatus === "trialing" && r.trialEndsAt) {
      const end = new Date(r.trialEndsAt).getTime();
      if (end <= now.getTime()) out.push({ kind: "trial_ended", id: r.id });
      else if (end <= soon) out.push({ kind: "trial_ending", id: r.id });
    }
    const level = creditAlertLevel(r.creditsMonth, r.allowance);
    if (level === 100) out.push({ kind: "credits_100", id: r.id });
    else if (level === 80) out.push({ kind: "credits_80", id: r.id });
    const s = marginStatus({ revenue: r.mrr, cost: r.aiCost30d, calls: r.aiCalls30d }, targets);
    if (s === "critical") out.push({ kind: "margin_critical", id: r.id });
    else if (s === "warning") out.push({ kind: "margin_warning", id: r.id });
  }
  const order: AttentionKind[] = [
    "margin_critical",
    "past_due",
    "credits_100",
    "trial_ended",
    "margin_warning",
    "trial_ending",
    "credits_80",
  ];
  return out.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
}
