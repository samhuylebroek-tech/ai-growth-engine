import { z } from "zod";

export const PERFORMANCE_VIEWS = [
  "overview",
  "economics",
  "metrics",
  "revenue",
  "costs",
  "experiments",
  "reports",
] as const;
export type PerformanceView = (typeof PERFORMANCE_VIEWS)[number];

/** Unit-filtered entry never silently broadens into a workspace-wide financial view. */
export function performanceSearch(search: Record<string, unknown>): {
  unit?: string;
  view?: PerformanceView;
} {
  const unit = z.guid().safeParse(search["unit"]);
  const view = z.enum(PERFORMANCE_VIEWS).safeParse(search["view"]);
  if (unit.success) return { unit: unit.data, view: "overview" };
  return view.success ? { view: view.data } : {};
}
