import { describe, expect, it } from "vitest";
import { parseAmount, computeRoi, WEEKS_PER_MONTH } from "@/lib/roi";

describe("website ROI calculator", () => {
  it("adds won-back time and extra sales, then subtracts the plan", () => {
    const r = computeRoi({
      hoursSaved: 3,
      hourValue: 50,
      extraCustomers: 2,
      profitPerCustomer: 150,
      monthlyPrice: 49,
    });
    expect(r.timeValue).toBeCloseTo(3 * WEEKS_PER_MONTH * 50);
    expect(r.salesValue).toBe(300);
    expect(r.net).toBeCloseTo(r.value - 49);
    expect(r.roiPercent).toBeCloseTo((r.net / 49) * 100);
  });

  it("rounds the customers needed to cover the plan up to whole customers", () => {
    const base = { hoursSaved: 0, hourValue: 0, extraCustomers: 0, monthlyPrice: 149 };
    expect(computeRoi({ ...base, profitPerCustomer: 100 }).breakEvenCustomers).toBe(2);
    expect(computeRoi({ ...base, profitPerCustomer: 149 }).breakEvenCustomers).toBe(1);
  });

  it("gives no return or break-even without a price or a profit per customer", () => {
    const r = computeRoi({
      hoursSaved: 2,
      hourValue: 40,
      extraCustomers: 1,
      profitPerCustomer: 0,
      monthlyPrice: 0,
    });
    expect(r.roiPercent).toBeNull();
    expect(r.breakEvenCustomers).toBeNull();
  });

  it("treats negative or invalid input as zero instead of inventing value", () => {
    const r = computeRoi({
      hoursSaved: -5,
      hourValue: Number.NaN,
      extraCustomers: -1,
      profitPerCustomer: 100,
      monthlyPrice: 49,
    });
    expect(r.value).toBe(0);
    expect(r.net).toBe(-49);
  });
});

describe("parseAmount", () => {
  it("reads what a visitor types, including an empty field and a decimal comma", () => {
    expect(parseAmount("")).toBe(0);
    expect(parseAmount("75")).toBe(75);
    expect(parseAmount("12,5")).toBe(12.5);
    expect(parseAmount("abc")).toBe(0);
  });
});
