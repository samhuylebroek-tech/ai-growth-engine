import type { PlanningDays } from "@/lib/onboarding/entry";

export const SCENARIOS = [
  { key: "conservative", multiplier: 0.75 },
  { key: "balanced", multiplier: 1 },
  { key: "ambitious", multiplier: 1.25 },
] as const;

export type BudgetAssumptions = {
  monthly: number;
  days: PlanningDays;
  costPerEnquiry: number | null;
  saleRate: number | null;
  revenuePerSale: number | null;
};

/** Explicit arithmetic model only. No benchmarks, actual ledger reads, currency conversion or writes. */
export function budgetScenarios(input: BudgetAssumptions) {
  const { monthly, days, costPerEnquiry, saleRate, revenuePerSale } = input;
  if (
    !Number.isFinite(monthly) ||
    monthly < 0 ||
    ![90, 180].includes(days) ||
    (costPerEnquiry !== null && (!Number.isFinite(costPerEnquiry) || costPerEnquiry <= 0)) ||
    (saleRate !== null && (!Number.isFinite(saleRate) || saleRate < 0 || saleRate > 100)) ||
    (revenuePerSale !== null && (!Number.isFinite(revenuePerSale) || revenuePerSale < 0))
  )
    return null;
  const scenarios = SCENARIOS.map(({ key, multiplier }) => {
    const month = monthly * multiplier;
    const total = (month * days) / 30;
    const enquiries = costPerEnquiry === null ? null : total / costPerEnquiry;
    const sales = enquiries === null || saleRate === null ? null : (enquiries * saleRate) / 100;
    const revenue = sales === null || revenuePerSale === null ? null : sales * revenuePerSale;
    return {
      key,
      multiplier,
      monthly: month,
      daily: month / 30,
      total,
      enquiries,
      sales,
      revenue,
      roas: revenue === null || total === 0 ? null : revenue / total,
    };
  });
  if (
    scenarios.some((s) =>
      [s.monthly, s.daily, s.total, s.enquiries, s.sales, s.revenue, s.roas].some(
        (n) => n !== null && !Number.isFinite(n),
      ),
    )
  )
    return null;
  return scenarios;
}
