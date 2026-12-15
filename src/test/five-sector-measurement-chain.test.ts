import { describe, expect, it } from "vitest";
import { summarizeMetric, forecastDeviations, type Measurement } from "@/lib/performance";
import { evidenceOf } from "@/lib/security/business-context";
import { contentReviewState } from "@/lib/content-review-state";

// Synthetic QA inputs, never customer results, forecasts or industry benchmarks.
const sectors = [
  { name: "Restaurant", initial: 10, actual: 12, target: 20, variance: -8 },
  { name: "Fitness", initial: 5, actual: 7, target: 10, variance: -3 },
  { name: "B2B-software", initial: 2, actual: 3, target: 6, variance: -3 },
  { name: "Webshop", initial: 20, actual: 25, target: 40, variance: -15 },
  { name: "Lokale dienstverlening", initial: 4, actual: 5, target: 8, variance: -3 },
];
describe.each(sectors)("$name: measurement -> interpretation -> review", (sector) => {
  const row = (
    id: string,
    kind: string,
    value: number,
    corrects_id: string | null = null,
  ): Measurement => ({
    id,
    metric_id: "qa",
    kind,
    value,
    corrects_id,
    period_start: "2026-11-01",
    period_end: "2026-11-30",
    created_at: "2026-12-08T12:00:00Z",
    source: kind === "imported_actual" ? "webhook:custom" : "QA fixture",
  });
  it("keeps plans apart, uses the corrected result and exposes source and uncertainty", () => {
    const rows = [
      row("plan", "planned", sector.target),
      row("forecast", "forecast", sector.target),
      row("first", "imported_actual", sector.initial),
      row("correction", "imported_actual", sector.actual, "first"),
    ];
    const summary = summarizeMetric({ id: "qa", direction: "increase" }, rows);
    expect(summary.actual?.value).toBe(sector.actual);
    expect(summary.actual?.correctedFrom).toBe(sector.initial);
    expect(summary.planned).toBe(sector.target);
    expect(summary.variance).toBe(sector.variance);
    expect(summary.onTrack).toBe(false);
    expect(forecastDeviations(rows)).toEqual([
      {
        month: "2026-11",
        forecast: sector.target,
        actual: sector.actual,
        deviation: sector.variance,
      },
    ]);
    const evidence = evidenceOf(
      "imported_actual",
      summary.actual?.source,
      summary.actual?.correctedFrom,
    );
    expect(evidence).toContain("not independently verified");
    expect(evidence).toContain("originally " + sector.initial);
  });
  it("never inherits rejection/approval after edits or reports an unmeasured plan as a result", () => {
    const version = { title: sector.name, body: "QA version one" };
    expect(
      contentReviewState({ title: sector.name, draft_body: "QA version one" }, version, "rejected"),
    ).toBe("rejected");
    expect(
      contentReviewState({ title: sector.name, draft_body: "QA version two" }, version, "approved"),
    ).toBe("draft");
    const summary = summarizeMetric({ id: "qa", direction: "increase" }, [
      row("plan", "planned", sector.target),
    ]);
    expect(summary.actual).toBeNull();
    expect(summary.variance).toBeNull();
    expect(summary.onTrack).toBeNull();
  });
});
