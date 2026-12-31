import { describe, expect, it } from "vitest";
import { evidenceOf, sourceName } from "@/lib/security/business-context";
import { summarizeMetric, type Measurement } from "@/lib/performance";

const row = (p: Partial<Measurement>): Measurement => ({
  id: "x",
  metric_id: "m",
  kind: "imported_actual",
  period_start: "2026-10-01",
  period_end: "2026-10-31",
  value: 1,
  corrects_id: null,
  created_at: "2026-11-01",
  ...p,
});

describe("Nova sees where a number came from", () => {
  it("names a webhook tool and never calls it verified", () => {
    expect(sourceName("webhook:zapier")).toBe("webhook from Zapier");
    const e = evidenceOf("imported_actual", "webhook:n8n");
    expect(e).toContain("n8n");
    expect(e).toContain("not independently verified");
  });
  it("keeps manual entries distinct from imported ones", () => {
    expect(evidenceOf("manual_actual", "user")).toBe("entered by the team, not verified");
    expect(evidenceOf("verified_actual")).toBe("verified measurement");
  });
  it("reports a corrected value together with the original", () => {
    const s = summarizeMetric({ id: "m", direction: "increase" }, [
      row({ id: "a", value: 7, source: "webhook:zapier" }),
      row({ id: "b", value: 8, corrects_id: "a", source: "webhook:zapier" }),
    ]);
    expect(s.actual?.value).toBe(8);
    expect(s.actual?.correctedFrom).toBe(7);
    expect(evidenceOf(s.actual!.kind, s.actual!.source, s.actual!.correctedFrom)).toContain(
      "corrected value, originally 7",
    );
  });
  it("an uncorrected value has no original", () => {
    const s = summarizeMetric({ id: "m", direction: "increase" }, [row({ id: "a", value: 7 })]);
    expect(s.actual?.correctedFrom).toBeUndefined();
  });
});

describe("monthly history keeps source and original value", async () => {
  const { monthlySeries } = await import("@/lib/performance");
  it("marks a corrected webhook month and leaves a manual month plain", () => {
    const pts = monthlySeries([
      row({ id: "a", value: 4, source: "webhook:zapier" }),
      row({ id: "b", value: 5, corrects_id: "a", source: "webhook:zapier" }),
      row({
        id: "c",
        kind: "manual_actual",
        period_start: "2026-11-01",
        period_end: "2026-11-30",
        value: 6,
        source: "manual",
      }),
    ]);
    expect(pts[0]).toMatchObject({ actual: 5, actualSource: "webhook:zapier", correctedFrom: 4 });
    expect(pts[1]?.correctedFrom).toBeUndefined();
  });
});
