import { describe, expect, it } from "vitest";
import { signalNotices } from "@/lib/notifications";
import type { Signal } from "@/lib/signals";

const signal = (over: Partial<Signal>): Signal => ({
  id: "budget_over_plan:line-1",
  code: "budget_over_plan",
  kind: "risk",
  impact: "high",
  urgency: "high",
  feasibility: "medium",
  basis: "recorded" as Signal["basis"],
  to: "/app/goals",
  vars: {},
  score: 0,
  ...over,
});

describe("business warnings as notices", () => {
  it("only urgent warnings become notices, with a stable id per underlying record", () => {
    const out = signalNotices([signal({}), signal({ id: "x:1", urgency: "medium" })]);
    expect(out.map((n) => n.id)).toEqual(["signal:budget_over_plan:line-1"]);
    expect(out[0]?.to).toBe("/app/goals");
  });
  it("high impact is urgent, lower impact asks for attention", () => {
    expect(signalNotices([signal({})])[0]?.severity).toBe("urgent");
    expect(signalNotices([signal({ impact: "medium" })])[0]?.severity).toBe("attention");
  });
});
