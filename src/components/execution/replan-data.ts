import { collectPages } from "@/lib/pagination";
import {
  growthDb,
  retryUnlessNotInstalled,
  type CampaignSpendRow,
  type TaskReplanDecisionRow,
  type TaskReplanProposalRow,
} from "@/lib/pending-schema";

export type ReplanData = { proposals: TaskReplanProposalRow[]; decisions: TaskReplanDecisionRow[] };

/** Complete scoped proposals and decisions under one creation watermark; fail closed on any page error. */
export function replanOptions(orgId: string | undefined, wsId: string | undefined) {
  return {
    queryKey: ["task-replan", orgId, wsId],
    enabled: !!orgId && !!wsId,
    retry: retryUnlessNotInstalled,
    queryFn: async (): Promise<ReplanData> => {
      if (!orgId || !wsId) throw new Error("Choose a workspace");
      const watermark = new Date().toISOString();
      const [proposals, decisions] = await Promise.all([
        collectPages<TaskReplanProposalRow>(async (cursor, size) => {
          let q = growthDb
            .from("task_replan_proposals")
            .select("*")
            .eq("org_id", orgId)
            .eq("workspace_id", wsId)
            .lte("created_at", watermark)
            .order("id")
            .limit(size);
          if (cursor) q = q.gt("id", cursor);
          return q;
        }),
        collectPages<TaskReplanDecisionRow>(async (cursor, size) => {
          let q = growthDb
            .from("task_replan_decisions")
            .select("*")
            .eq("org_id", orgId)
            .eq("workspace_id", wsId)
            .lte("created_at", watermark)
            .order("id")
            .limit(size);
          if (cursor) q = q.gt("id", cursor);
          return q;
        }),
      ]);
      return {
        proposals: proposals.sort(
          (a, b) => b.created_at.localeCompare(a.created_at) || b.id.localeCompare(a.id),
        ),
        decisions: decisions.sort(
          (a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id),
        ),
      };
    },
  };
}

/** Every campaign spend entry of one business (ID keyset pages, fails closed). */
export function campaignSpendOptions(orgId: string | undefined, wsId: string | undefined) {
  return {
    queryKey: ["campaign-spend", orgId, wsId],
    enabled: !!orgId && !!wsId,
    retry: retryUnlessNotInstalled,
    queryFn: async (): Promise<CampaignSpendRow[]> => {
      if (!orgId || !wsId) throw new Error("Choose a workspace");
      const watermark = new Date().toISOString();
      return collectPages<CampaignSpendRow>(async (cursor, size) => {
        let q = growthDb
          .from("campaign_spend_entries")
          .select("*")
          .eq("org_id", orgId)
          .eq("workspace_id", wsId)
          .lte("created_at", watermark)
          .order("id")
          .limit(size);
        if (cursor) q = q.gt("id", cursor);
        return q;
      });
    },
  };
}
