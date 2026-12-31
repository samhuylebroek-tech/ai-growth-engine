import { collectPages } from "@/lib/pagination";
import { growthDb } from "@/lib/pending-schema";

export type GrowthPlanVersionSummary = {
  id: string;
  strategy_id: string;
  version: number;
  status: string;
  title: string;
  summary: string;
  strategic_thesis: string;
  approved_at: string | null;
  created_at: string;
  plan_snapshot: unknown;
};

const PLAN_SELECT =
  "id,strategy_id,version,status,title,summary,strategic_thesis,approved_at,created_at,plan_snapshot";

/** Recent history must not hide an older approved plan that still drives execution. */
export function mergePlanVersions(
  recent: readonly GrowthPlanVersionSummary[],
  approved: readonly GrowthPlanVersionSummary[],
) {
  return [...new Map([...recent, ...approved].map((plan) => [plan.id, plan])).values()].sort(
    (a, b) => b.version - a.version,
  );
}

export async function readGrowthPlanVersions(orgId: string, workspaceId: string, goalId: string) {
  const scoped = () =>
    growthDb
      .from("growth_plan_versions")
      .select(PLAN_SELECT)
      .eq("org_id", orgId)
      .eq("workspace_id", workspaceId)
      .eq("goal_id", goalId);
  const [recentResult, approvedResult] = await Promise.all([
    scoped().order("version", { ascending: false }).limit(10),
    scoped().eq("status", "approved").order("version", { ascending: false }).limit(1),
  ]);
  if (recentResult.error) throw recentResult.error;
  if (approvedResult.error) throw approvedResult.error;
  return mergePlanVersions(
    (recentResult.data ?? []) as GrowthPlanVersionSummary[],
    (approvedResult.data ?? []) as GrowthPlanVersionSummary[],
  );
}

export type GoalLinkRow = { id: string; title: string; goal_id: string | null; status: string };

/** Read every visible project/campaign before filtering linked or available work. */
export async function readGoalLinkRows(orgId: string, workspaceId: string) {
  const watermark = new Date().toISOString();
  const all = (table: "projects" | "campaigns") =>
    collectPages<GoalLinkRow>(async (cursor, size) => {
      const query = growthDb
        .from(table)
        .select("id,title,goal_id,status")
        .eq("org_id", orgId)
        .eq("workspace_id", workspaceId)
        .neq("status", "archived")
        .lte("created_at", watermark)
        .order("id")
        .limit(size);
      const result = await (cursor ? query.gt("id", cursor) : query);
      return { data: (result.data ?? null) as GoalLinkRow[] | null, error: result.error };
    }, 100);
  const [projects, campaigns] = await Promise.all([all("projects"), all("campaigns")]);
  return { projects, campaigns };
}
