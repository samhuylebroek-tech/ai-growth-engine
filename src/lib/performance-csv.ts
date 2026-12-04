import Papa from "papaparse";
import { monthPeriod } from "@/lib/performance";

export const CSV_MAX_BYTES = 262144;
export const CSV_MAX_ROWS = 100;
export type CsvValue = { month: string; value: number; note: string; start: string; end: string };

/** CSV entry keeps manual provenance. Files are never AI evidence, provider imports or automatic corrections. */
export function parsePerformanceCsv(text: string, unit: string): CsvValue[] {
  if (new TextEncoder().encode(text).byteLength > CSV_MAX_BYTES) throw new Error("size");
  const result = Papa.parse<Record<string, string>>(text.replace(/^\uFEFF/, ""), {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) => h.trim().toLowerCase(),
    preview: CSV_MAX_ROWS + 1,
  });
  if (
    result.errors.length ||
    !result.meta.fields?.includes("month") ||
    !result.meta.fields.includes("value")
  )
    throw new Error("format");
  if (result.meta.fields.some((field) => !["month", "value", "note"].includes(field)))
    throw new Error("format");
  if (!result.data.length || result.data.length > CSV_MAX_ROWS) throw new Error("rows");
  const seen = new Set<string>();
  return result.data.map((row) => {
    const month = (row["month"] ?? "").trim();
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || seen.has(month)) throw new Error("month");
    seen.add(month);
    const raw = (row["value"] ?? "").trim();
    if (!/^-?\d+(?:\.\d+)?$/.test(raw)) throw new Error("value");
    const value = Number(raw);
    if (
      !Number.isFinite(value) ||
      Math.abs(value) >= 1e15 ||
      (unit !== "percent" && value < 0) ||
      (unit === "percent" && Math.abs(value) > 1000)
    )
      throw new Error("value");
    const note = (row["note"] ?? "").trim();
    if (note.length > 500) throw new Error("note");
    const { start, end } = monthPeriod(month);
    return { month, value, note, start, end };
  });
}

export type CsvMeasurement = {
  metric_id: string;
  org_id: string;
  workspace_id: string;
  kind: string;
  period_start: string;
  period_end: string;
  value: number | string;
  request_key: string;
  note: string;
  source_ref: string;
  corrects_id: string | null;
};
export function csvMeasurementMatches(
  row: CsvMeasurement,
  scope: { metric: string; org: string; workspace: string },
  value: CsvValue,
  key: string,
) {
  return (
    row.metric_id === scope.metric &&
    row.org_id === scope.org &&
    row.workspace_id === scope.workspace &&
    row.kind === "manual_actual" &&
    row.period_start === value.start &&
    row.period_end === value.end &&
    Number(row.value) === value.value &&
    row.request_key === key &&
    row.note === value.note &&
    row.source_ref === "User-selected CSV" &&
    row.corrects_id === null
  );
}
