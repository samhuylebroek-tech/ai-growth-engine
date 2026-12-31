import { describe, expect, it } from "vitest";
import { planningWeeks } from "@/lib/onboarding/entry";
import { parseStrategy } from "@/lib/growth-strategy";

describe("planning horizon", () => {
  it("covers all 90 days, including a partial last week", () => expect(planningWeeks(90)).toBe(13));
  it("covers all 180 days, including a partial last week", () =>
    expect(planningWeeks(180)).toBe(26));
  it("refuses AI actions outside a requested 90-day plan without silently deleting them", () => {
    const result = JSON.stringify({
      summary: "Plan",
      channels: [],
      actions: [{ title: "Prepare campaign", week: 14, effort: "low" }],
      kpis: [],
      risks: [],
      assumptions: [],
    });
    expect(() => parseStrategy(result, planningWeeks(90))).toThrow(
      "outside the requested planning horizon",
    );
    expect(parseStrategy(result, planningWeeks(180)).actions[0]?.week).toBe(14);
  });
});
