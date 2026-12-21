/** Average number of weeks in a month, used to turn weekly hours into a monthly amount. */
export const WEEKS_PER_MONTH = 52 / 12;

export type RoiInput = {
  /** Hours per week the visitor expects to win back; their own estimate. */
  hoursSaved: number;
  hourValue: number;
  extraCustomers: number;
  profitPerCustomer: number;
  monthlyPrice: number;
};

export type RoiResult = {
  timeValue: number;
  salesValue: number;
  value: number;
  net: number;
  /** Net result as a percentage of the plan price; null without a price. */
  roiPercent: number | null;
  /** Whole extra customers needed to cover the plan; null without a profit per customer. */
  breakEvenCustomers: number | null;
};

/** Reads an amount as typed, with a comma or a point as decimal sign; anything unreadable counts as 0. */
export function parseAmount(text: string): number {
  const n = Number(text.trim().replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

const amount = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

/** Pure arithmetic over the visitor's own numbers. It assumes nothing and promises nothing. */
export function computeRoi(input: RoiInput): RoiResult {
  const price = amount(input.monthlyPrice);
  const profit = amount(input.profitPerCustomer);
  const timeValue = amount(input.hoursSaved) * WEEKS_PER_MONTH * amount(input.hourValue);
  const salesValue = amount(input.extraCustomers) * profit;
  const value = timeValue + salesValue;
  const net = value - price;
  return {
    timeValue,
    salesValue,
    value,
    net,
    roiPercent: price > 0 ? (net / price) * 100 : null,
    breakEvenCustomers: profit > 0 ? Math.ceil(price / profit) : null,
  };
}
