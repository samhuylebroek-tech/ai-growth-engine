import type { PlanningDays } from "@/lib/onboarding/entry";

export const SCENARIOS = [
  { key: "conservative", multiplier: 0.75 },
  { key: "balanced", multiplier: 1 },
  { key: "ambitious", multiplier: 1.25 },
] as const;

export type BudgetAssumptions = {
  monthly: number;
  days: PlanningDays;
  /** Low and optional high assumptions supplied by the user; no benchmark is inserted. */
  costPerEnquiry: number | null;
  saleRate: number | null;
  revenuePerSale: number | null;
  costPerEnquiryHigh?: number | null;
  saleRateHigh?: number | null;
  revenuePerSaleHigh?: number | null;
};

export type EstimateRange = { low: number; high: number };
const range = (low: number, high: number): EstimateRange => ({ low, high });
const validHigh = (low: number | null, high: number | null | undefined) =>
  high === undefined || high === null || (low !== null && Number.isFinite(high) && high >= low);

/** Explicit arithmetic model only. No benchmarks, actual ledger reads, currency conversion or writes. */
export function budgetScenarios(input: BudgetAssumptions) {
  const { monthly, days, costPerEnquiry, saleRate, revenuePerSale } = input;
  const costHigh = input.costPerEnquiryHigh ?? costPerEnquiry;
  const rateHigh = input.saleRateHigh ?? saleRate;
  const valueHigh = input.revenuePerSaleHigh ?? revenuePerSale;
  if (
    !Number.isFinite(monthly) ||
    monthly < 0 ||
    ![90, 180].includes(days) ||
    (costPerEnquiry !== null && (!Number.isFinite(costPerEnquiry) || costPerEnquiry <= 0)) ||
    (saleRate !== null && (!Number.isFinite(saleRate) || saleRate < 0 || saleRate > 100)) ||
    (revenuePerSale !== null && (!Number.isFinite(revenuePerSale) || revenuePerSale < 0)) ||
    (costHigh !== null && (!Number.isFinite(costHigh) || costHigh <= 0)) ||
    (rateHigh !== null && (!Number.isFinite(rateHigh) || rateHigh < 0 || rateHigh > 100)) ||
    (valueHigh !== null && (!Number.isFinite(valueHigh) || valueHigh < 0)) ||
    !validHigh(costPerEnquiry, input.costPerEnquiryHigh) ||
    !validHigh(saleRate, input.saleRateHigh) ||
    !validHigh(revenuePerSale, input.revenuePerSaleHigh)
  )
    return null;
  const scenarios = SCENARIOS.map(({ key, multiplier }) => {
    const month = monthly * multiplier;
    const total = (month * days) / 30;
    const enquiries = costPerEnquiry === null ? null : total / costPerEnquiry;
    const sales = enquiries === null || saleRate === null ? null : (enquiries * saleRate) / 100;
    const revenue = sales === null || revenuePerSale === null ? null : sales * revenuePerSale;
    const enquiryRange =
      costPerEnquiry === null || costHigh === null
        ? null
        : range(total / costHigh, total / costPerEnquiry);
    const salesRange =
      enquiryRange === null || saleRate === null || rateHigh === null
        ? null
        : range((enquiryRange.low * saleRate) / 100, (enquiryRange.high * rateHigh) / 100);
    const revenueRange =
      salesRange === null || revenuePerSale === null || valueHigh === null
        ? null
        : range(salesRange.low * revenuePerSale, salesRange.high * valueHigh);
    const roasRange =
      revenueRange === null || total === 0
        ? null
        : range(revenueRange.low / total, revenueRange.high / total);
    const roiRange =
      revenueRange === null || total === 0
        ? null
        : range((revenueRange.low - total) / total, (revenueRange.high - total) / total);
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
      ranges: {
        enquiries: enquiryRange,
        sales: salesRange,
        revenue: revenueRange,
        roas: roasRange,
        roi: roiRange,
      },
    };
  });
  if (
    scenarios.some((s) =>
      [
        s.monthly,
        s.daily,
        s.total,
        s.enquiries,
        s.sales,
        s.revenue,
        s.roas,
        ...Object.values(s.ranges).flatMap((r) => (r ? [r.low, r.high] : [])),
      ].some((n) => n !== null && !Number.isFinite(n)),
    )
  )
    return null;
  return scenarios;
}
