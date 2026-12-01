import { describe, expect, it } from "vitest";
import { budgetScenarios, type BudgetAssumptions } from "@/lib/budget-scenarios";
const input: BudgetAssumptions = {
  monthly: 600,
  days: 90,
  costPerEnquiry: null,
  saleRate: null,
  revenuePerSale: null,
};
describe("modeled budgets", () => {
  it("uses explicit 75/100/125 percent scenarios over three planning months", () => {
    expect(budgetScenarios(input)?.map((s) => [s.monthly, s.daily, s.total])).toEqual([
      [450, 15, 1350],
      [600, 20, 1800],
      [750, 25, 2250],
    ]);
  });
  it("supports a 180-day horizon without changing the monthly budget", () => {
    expect(budgetScenarios({ ...input, days: 180 })?.[1]).toMatchObject({
      monthly: 600,
      total: 3600,
    });
  });
  it("never invents leads, revenue or return without supplied assumptions", () => {
    expect(budgetScenarios(input)?.[1]).toMatchObject({
      enquiries: null,
      sales: null,
      revenue: null,
      roas: null,
    });
  });
  it("calculates solely from the user's cost, sale rate and sale value", () => {
    expect(
      budgetScenarios({ ...input, costPerEnquiry: 20, saleRate: 10, revenuePerSale: 100 })?.[1],
    ).toMatchObject({ enquiries: 90, sales: 9, revenue: 900, roas: 0.5 });
  });
  it("does not divide a zero budget or zero enquiry cost", () => {
    expect(
      budgetScenarios({
        ...input,
        monthly: 0,
        costPerEnquiry: 20,
        saleRate: 0,
        revenuePerSale: 100,
      })?.[1]?.roas,
    ).toBeNull();
    expect(budgetScenarios({ ...input, costPerEnquiry: 0 })).toBeNull();
  });
  it("rejects invalid inputs instead of rendering fabricated projections", () => {
    expect(budgetScenarios({ ...input, monthly: -1 })).toBeNull();
    expect(budgetScenarios({ ...input, saleRate: 101 })).toBeNull();
    expect(budgetScenarios({ ...input, revenuePerSale: Infinity })).toBeNull();
    expect(budgetScenarios({ ...input, monthly: 1e308 })).toBeNull();
  });
});
