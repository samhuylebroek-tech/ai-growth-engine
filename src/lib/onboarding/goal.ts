export type SetupGoal = {
  id: string;
  org_id: string;
  workspace_id: string;
  title: string;
  objective: string;
  metric: string;
  target: number | null;
  due_date: string | null;
  priority: "primary" | "secondary";
};

/** A failed response reuses the same ID. A changed payload must use a new ID, never overwrite saved work. */
export async function ensureSetupGoal(
  goal: SetupGoal,
  store: {
    read: () => Promise<SetupGoal | null>;
    insert: (goal: SetupGoal) => Promise<void>;
  },
) {
  const verify = (row: SetupGoal) => {
    for (const key of Object.keys(goal) as (keyof SetupGoal)[])
      if (row[key] !== goal[key]) throw new Error("setup_goal_changed");
    return row.id;
  };
  const existing = await store.read();
  if (existing) return verify(existing);
  try {
    await store.insert(goal);
  } catch {
    // A transport error can occur after the insert committed. Only an exact scoped read proves success.
    const recovered = await store.read();
    if (recovered) return verify(recovered);
    throw new Error("setup_goal_unconfirmed");
  }
  const saved = await store.read();
  if (!saved) throw new Error("setup_goal_unconfirmed");
  return verify(saved);
}

export function setupNumbers(budget: string, target: string) {
  const parse = (s: string) => (s.trim() ? Number(s) : null);
  const monthly = parse(budget);
  const goalTarget = parse(target);
  if (
    [monthly, goalTarget].some((n) => n !== null && (!Number.isFinite(n) || n < 0)) ||
    (monthly !== null && monthly > 100000000)
  )
    return null;
  return { monthly, goalTarget };
}
