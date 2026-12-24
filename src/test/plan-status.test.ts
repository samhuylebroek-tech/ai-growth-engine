import { describe, expect, it } from "vitest";
import { planNotice } from "@/lib/plan-status";

const now = new Date("2026-12-21T12:00:00Z");
describe("plan notice", () => {
  it("says a trial has ended once its end date has passed", () => {
    expect(planNotice({ status: "trialing", trial_ends_at: "2026-11-28T00:00:00Z" }, now)).toEqual({
      kind: "trial_ended",
      date: "2026-11-28T00:00:00Z",
    });
  });
  it("reminds in the last three days of a trial, not earlier", () => {
    expect(
      planNotice({ status: "trialing", trial_ends_at: "2026-12-23T12:00:00Z" }, now)?.kind,
    ).toBe("trial_ending");
    expect(
      planNotice({ status: "trialing", trial_ends_at: "2026-12-23T12:00:00Z" }, now)?.days,
    ).toBe(2);
    expect(
      planNotice({ status: "trialing", trial_ends_at: "2026-12-30T12:00:00Z" }, now),
    ).toBeNull();
  });
  it("is silent for an active plan and never guesses when the plan could not be read", () => {
    expect(planNotice({ status: "active", trial_ends_at: null }, now)).toBeNull();
    expect(planNotice(undefined, now)).toBeNull();
  });
  it("reports a cancelled, unpaid or missing plan as inactive", () => {
    expect(planNotice({ status: "canceled", trial_ends_at: null }, now)).toEqual({
      kind: "inactive",
    });
    expect(planNotice(null, now)).toEqual({ kind: "inactive" });
  });
});
