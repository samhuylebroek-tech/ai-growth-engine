import { describe, expect, it } from "vitest";
import { estimatedCostAmounts } from "@/lib/integration-health";

describe("external estimated costs", () => {
  it("keeps €100 real and €50 simulated separate instead of showing €150", () => {
    expect(estimatedCostAmounts({ EUR: { real: 100, simulated: 50 } })).toEqual([
      { currency: "EUR", amount: 100, simulated: false },
      { currency: "EUR", amount: 50, simulated: true },
    ]);
  });

  it("shows only the category that has a recorded estimate", () => {
    expect(estimatedCostAmounts({ EUR: { real: 100, simulated: 0 } })).toEqual([
      { currency: "EUR", amount: 100, simulated: false },
    ]);
    expect(estimatedCostAmounts({ EUR: { real: 0, simulated: 50 } })).toEqual([
      { currency: "EUR", amount: 50, simulated: true },
    ]);
  });
});
