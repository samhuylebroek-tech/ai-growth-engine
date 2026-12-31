/** What a business should be told about its plan before an AI action is refused. Pure; no reads. */
export type PlanNoticeKind = "trial_ended" | "inactive" | "trial_ending";
export type PlanNotice = { kind: PlanNoticeKind; days?: number; date?: string };
export type PlanState = { status: string; trial_ends_at: string | null } | null;

const DAY = 86_400_000;
/** Days before the end of a trial from which the reminder shows. */
export const TRIAL_REMINDER_DAYS = 3;

/**
 * `undefined` means the plan could not be read: nothing is claimed. `null` means there is no subscription row.
 * The rules mirror the server check before AI work: only an active plan or a running trial may use AI.
 */
export function planNotice(sub: PlanState | undefined, now: Date = new Date()): PlanNotice | null {
  if (sub === undefined) return null;
  if (sub === null) return { kind: "inactive" };
  if (sub.status === "trialing" && sub.trial_ends_at) {
    const end = new Date(sub.trial_ends_at).getTime();
    if (Number.isNaN(end)) return null;
    if (end < now.getTime()) return { kind: "trial_ended", date: sub.trial_ends_at };
    const days = Math.ceil((end - now.getTime()) / DAY);
    return days <= TRIAL_REMINDER_DAYS
      ? { kind: "trial_ending", days, date: sub.trial_ends_at }
      : null;
  }
  return ["active", "trialing"].includes(sub.status) ? null : { kind: "inactive" };
}
