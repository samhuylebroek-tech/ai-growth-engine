/** Only a successful, complete read may redirect a business into setup. Read failures never mean new business. */
export function needsFirstSetup(input: {
  path: string;
  loaded: boolean;
  complete: boolean;
  completedAt: string | null | undefined;
  canConfirm: boolean;
}) {
  return (
    (input.path === "/app" || input.path === "/app/overview") &&
    input.loaded &&
    input.complete &&
    !input.completedAt &&
    input.canConfirm
  );
}

export const PLANNING_DAYS = [90, 180] as const;
export type PlanningDays = (typeof PLANNING_DAYS)[number];
export function planningWeeks(days: PlanningDays) {
  return Math.ceil(days / 7);
}
