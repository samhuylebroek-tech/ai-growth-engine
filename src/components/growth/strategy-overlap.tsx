import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { readAllRows } from "@/lib/pagination";
import { growthDb, isNotInstalled, retryUnlessNotInstalled } from "@/lib/pending-schema";
import { channelOverlaps, type OverlapGoal } from "@/lib/strategy-overlap";

/**
 * Shows where approved plans of different goals use the same channel, so budget and attention are not planned
 * twice by accident. Read-only: it points to the overlap and leaves the decision to the team.
 */
export function StrategyOverlap({
  orgId,
  wsId,
  goals,
}: {
  orgId: string;
  wsId: string;
  goals: OverlapGoal[] | undefined;
}) {
  const { t } = useI18n();
  const q = useQuery({
    queryKey: ["strategy-overlap", orgId, wsId],
    retry: retryUnlessNotInstalled,
    queryFn: async () => {
      const [plans, initiatives] = await Promise.all([
        readAllRows(
          (from, to) =>
            growthDb
              .from("growth_plan_versions")
              .select("id,goal_id,status")
              .eq("org_id", orgId)
              .eq("workspace_id", wsId)
              .eq("status", "approved")
              .order("id")
              .range(from, to),
          5000,
        ),
        readAllRows(
          (from, to) =>
            growthDb
              .from("growth_initiatives")
              .select("id,plan_version_id,channel,title")
              .eq("org_id", orgId)
              .eq("workspace_id", wsId)
              .order("id")
              .range(from, to),
          20000,
        ),
      ]);
      if (plans.error) throw plans.error;
      if (initiatives.error) throw initiatives.error;
      return { plans: plans.data ?? [], initiatives: initiatives.data ?? [] };
    },
  });
  if (q.isError && isNotInstalled(q.error)) return null;
  if (q.isError)
    return (
      <div role="alert" className="mb-6 flex flex-wrap items-center gap-3 text-sm text-destructive">
        <p>{t("goals.overlap.failed")}</p>
        <Button size="sm" variant="outline" onClick={() => q.refetch()}>
          {t("pg.retry")}
        </Button>
      </div>
    );
  if (!q.data || !goals) return null;
  const overlaps = channelOverlaps(q.data.plans, q.data.initiatives, goals);
  if (!overlaps.length) return null;
  return (
    <section
      aria-labelledby="strategy-overlap-title"
      className="mb-6 rounded-lg border border-warning/40 bg-warning/5 p-4"
    >
      <h2 id="strategy-overlap-title" className="text-sm font-semibold">
        {t("goals.overlap.title")}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("goals.overlap.body")}</p>
      <ul className="mt-3 space-y-3">
        {overlaps.map((o) => (
          <li key={o.channel} className="text-sm">
            <p className="font-medium">
              {t("goals.overlap.channel", { channel: o.channel, n: o.goals.length })}
            </p>
            <ul className="mt-1 space-y-0.5 text-muted-foreground">
              {o.goals.map((g) => (
                <li key={g.id} className="break-words">
                  {g.title}: {g.initiatives.join(", ")}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">{t("goals.overlap.note")}</p>
    </section>
  );
}
