import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useOrg } from "@/lib/org-context";
import { can } from "@/lib/permissions";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { StrategyPanel } from "@/components/growth/strategy-panel";

export function PlanLaunch({ goalId }: { goalId?: string }) {
  const o = useOrg();
  const { t } = useI18n();
  const goals = useQuery({
    queryKey: ["setup-plan-goal", o.org?.id, o.workspace?.id, goalId ?? "main"],
    enabled: !!o.org && !!o.workspace,
    queryFn: async () => {
      const query = supabase
        .from("growth_goals")
        .select("id,title,priority")
        .eq("org_id", o.org?.id ?? "")
        .eq("workspace_id", o.workspace?.id ?? "")
        .eq("status", "active")
        .order("priority")
        .order("created_at", { ascending: false })
        .limit(1);
      const r = await (goalId ? query.eq("id", goalId) : query).maybeSingle();
      if (r.error) throw r.error;
      return r.data;
    },
  });
  if (goals.isPending)
    return (
      <p role="status">
        <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
        {t("ob.loading")}
      </p>
    );
  if (goals.isError)
    return (
      <div role="alert" className="space-y-3">
        <p>{t("ob.readFailed")}</p>
        <Button variant="outline" onClick={() => void goals.refetch()}>
          {t("lead.retry")}
        </Button>
      </div>
    );
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-3xl font-semibold">{t("mp.title")}</h1>
        <p className="mt-3 text-muted-foreground">{t("mp.intro")}</p>
      </header>
      {goals.data && o.org && o.workspace && can(o.workspaceRole, "ai.use") ? (
        <>
          <p className="text-sm">
            <span className="text-muted-foreground">{t("mp.goal")}: </span>
            {goals.data.title}
          </p>
          <StrategyPanel
            key={`${o.org.id}:${o.workspace.id}:${goals.data.id}`}
            orgId={o.org.id}
            wsId={o.workspace.id}
            goalId={goals.data.id}
            goalTitle={goals.data.title}
            userId={o.userId}
            initialOpen
          />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          {t(goals.data ? "ob.readOnly" : "mp.noGoal")}
        </p>
      )}
      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <Button asChild>
          <Link to="/app/goals">{t("mp.plans")}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/app/onboarding" search={{ section: "customers" }}>
            {t("mp.more")}
          </Link>
        </Button>
      </div>
    </div>
  );
}
