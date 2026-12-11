import { describe, expect, it } from "vitest";
import { needsFirstSetup, planningWeeks } from "@/lib/onboarding/entry";
import { parseStrategy } from "@/lib/growth-strategy";

const fresh = { path: "/app", loaded: true, complete: true, completedAt: null, canConfirm: true };
describe("first-time setup", () => {
  it("guides a new editor into setup from home", () => expect(needsFirstSetup(fresh)).toBe(true));
  it("preserves returning users' home", () =>
    expect(needsFirstSetup({ ...fresh, completedAt: "2026-12-01" })).toBe(false));
  it("never interprets failed or incomplete reads as a new business", () => {
    expect(needsFirstSetup({ ...fresh, loaded: false })).toBe(false);
    expect(needsFirstSetup({ ...fresh, complete: false })).toBe(false);
  });
  it("does not send viewers or deep links to an unusable setup form", () => {
    expect(needsFirstSetup({ ...fresh, canConfirm: false })).toBe(false);
    expect(needsFirstSetup({ ...fresh, path: "/app/campaigns" })).toBe(false);
  });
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
