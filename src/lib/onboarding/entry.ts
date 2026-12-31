export const PLANNING_DAYS = [90, 180] as const;
export type PlanningDays = (typeof PLANNING_DAYS)[number];
export function planningWeeks(days: PlanningDays) {
  return Math.ceil(days / 7);
}
