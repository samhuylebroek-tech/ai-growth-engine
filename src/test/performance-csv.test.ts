import { describe, expect, it } from "vitest";
import {
  parsePerformanceCsv,
  csvMeasurementMatches,
  CSV_MAX_BYTES,
  type CsvMeasurement,
} from "@/lib/performance-csv";
describe("CSV result entry", () => {
  it("parses quoted notes and real month boundaries", () => {
    expect(
      parsePerformanceCsv('month,value,note\n2024-02,12.5,"Calls, not sales"', "count"),
    ).toEqual([
      {
        month: "2024-02",
        value: 12.5,
        note: "Calls, not sales",
        start: "2024-02-01",
        end: "2024-02-29",
      },
    ]);
  });
  it("rejects duplicate months, invalid dates, expressions and negative counts", () => {
    for (const text of [
      "month,value\n2026-01,2\n2026-01,3",
      "month,value\n2026-13,2",
      "month,value\n2026-01,=2+3",
      "month,value\n2026-01,-1",
    ])
      expect(() => parsePerformanceCsv(text, "count")).toThrow();
  });
  it("enforces bounded files and row counts", () => {
    expect(() => parsePerformanceCsv("x".repeat(CSV_MAX_BYTES + 1), "count")).toThrow("size");
    expect(() => parsePerformanceCsv("month,value\n" + "2026-01,1\n".repeat(101), "count")).toThrow(
      "rows",
    );
  });
  it("requires exact scope, manual provenance and immutable request read-back", () => {
    const value = parsePerformanceCsv("month,value\n2026-01,12", "count")[0];
    if (!value) throw new Error("Missing parsed row");
    const scope = { metric: "m", org: "o", workspace: "w" };
    const row: CsvMeasurement = {
      metric_id: "m",
      org_id: "o",
      workspace_id: "w",
      kind: "manual_actual",
      period_start: value.start,
      period_end: value.end,
      value: 12,
      request_key: "r",
      note: "",
      source_ref: "User-selected CSV",
      corrects_id: null,
    };
    expect(csvMeasurementMatches(row, scope, value, "r")).toBe(true);
    for (const changed of [
      { ...row, workspace_id: "other" },
      { ...row, kind: "imported_actual" },
      { ...row, value: 13 },
      { ...row, corrects_id: "existing" },
    ])
      expect(csvMeasurementMatches(changed, scope, value, "r")).toBe(false);
  });
});
