import { describe, expect, it } from "vitest";
import { preferredStrategySource, recoverPaidStrategy } from "@/lib/strategy-recovery";

const goal = "11111111-1111-4111-8111-111111111111";
const otherGoal = "22222222-2222-4222-8222-222222222222";
const key = "33333333-3333-4333-8333-333333333333";
const reply = JSON.stringify({
  summary: "Recovered strategy",
  channels: [],
  actions: [{ title: "First recovered step", week: 1, effort: "low" }],
  kpis: [],
  risks: [],
  assumptions: [],
});
const paid = {
  request_key: key,
  reply,
  input: { goalId: goal, horizonWeeks: 13 },
};

describe("paid strategy recovery", () => {
  it("reopens a paid answer whose browser insert is missing with the original key", () => {
    const recovered = recoverPaidStrategy([paid], goal, new Set());
    expect(recovered?.key).toBe(key);
    expect(recovered?.strategy.summary).toBe("Recovered strategy");
    expect(recovered?.strategy.actions[0]?.title).toBe("First recovered step");
  });

  it("does not duplicate an already saved strategy or recover another goal", () => {
    expect(recoverPaidStrategy([paid], goal, new Set([key]))).toBeNull();
    expect(recoverPaidStrategy([paid], otherGoal, new Set())).toBeNull();
  });

  it("recovers newer paid work instead of opening only an older saved strategy", () => {
    expect(preferredStrategySource(false, true, true)).toBe("recovered");
    expect(preferredStrategySource(true, true, true)).toBe("current");
    expect(preferredStrategySource(false, false, true)).toBe("saved");
  });
});
