/**
 * Approved growth plans side by side: a channel that carries initiatives for more than one active goal is flagged,
 * because the same audience, budget and time are then easily planned twice. Pure over rows the caller read
 * completely under its own access; it never judges which plan is right and changes nothing.
 */
export type OverlapPlan = { id: string; goal_id: string; status: string };
export type OverlapInitiative = { plan_version_id: string; channel: string | null; title: string };
export type OverlapGoal = { id: string; title: string; status: string };
export type ChannelOverlap = {
  channel: string;
  goals: { id: string; title: string; initiatives: string[] }[];
};

const norm = (s: string | null | undefined) => (s ?? "").trim().toLowerCase();

export function channelOverlaps(
  plans: OverlapPlan[],
  initiatives: OverlapInitiative[],
  goals: OverlapGoal[],
): ChannelOverlap[] {
  const activeGoal = new Map(goals.filter((g) => g.status === "active").map((g) => [g.id, g]));
  const goalOfPlan = new Map(
    plans
      .filter((p) => p.status === "approved" && activeGoal.has(p.goal_id))
      .map((p) => [p.id, p.goal_id]),
  );
  const byChannel = new Map<string, { label: string; goals: Map<string, string[]> }>();
  for (const i of initiatives) {
    const goalId = goalOfPlan.get(i.plan_version_id);
    const key = norm(i.channel);
    if (!goalId || !key) continue;
    const entry = byChannel.get(key) ?? { label: (i.channel ?? "").trim(), goals: new Map() };
    entry.goals.set(goalId, [...(entry.goals.get(goalId) ?? []), i.title]);
    byChannel.set(key, entry);
  }
  return [...byChannel.values()]
    .filter((e) => e.goals.size > 1)
    .map((e) => ({
      channel: e.label,
      goals: [...e.goals.entries()]
        .map(([id, titles]) => ({
          id,
          title: activeGoal.get(id)?.title ?? "",
          initiatives: titles,
        }))
        .sort((a, b) => a.title.localeCompare(b.title)),
    }))
    .sort((a, b) => b.goals.length - a.goals.length || a.channel.localeCompare(b.channel));
}
