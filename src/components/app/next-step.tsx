import { queryOptions, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Compass } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { growthDb } from "@/lib/pending-schema";
import { sameDayOrder, taskDisplayTitle } from "@/lib/task-display";
import { useOrg } from "@/lib/org-context";
import { can } from "@/lib/permissions";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/messages";
import { nextSteps, type NextStep as Step } from "@/lib/next-step";
import { growthSignalsOptions } from "@/components/app/growth-signals";
import { HOME_DUPLICATES } from "@/lib/signals";
import { ANSWER_SOURCE } from "@/lib/onboarding/questions";
import { overallProgress } from "@/lib/onboarding/answers";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type NextStepCounts = {
  onboardingDone: boolean;
  confirmedFacts: number;
  unconfirmedFacts: number;
  pendingApprovals: number;
  highRiskApprovals: number;
  overdueTasks: number;
};

/** Shared with the start checklist on Home, so both read the goal and plan once. */
export const activeGoalOptions = (orgId: string | undefined, wsId: string | undefined) =>
  queryOptions({
    queryKey: ["next-step-goal", orgId, wsId],
    enabled: !!orgId && !!wsId,
    queryFn: async () => {
      const r = await supabase
        .from("growth_goals")
        .select("id", { count: "exact", head: true })
        .eq("org_id", orgId!)
        .eq("workspace_id", wsId!)
        .eq("status", "active");
      if (r.error) throw r.error;
      return (r.count ?? 0) > 0;
    },
  });
export const planStateOptions = (
  orgId: string | undefined,
  wsId: string | undefined,
  onboardingDone: boolean,
) =>
  queryOptions({
    queryKey: ["next-step-plan", orgId, wsId],
    enabled: !!orgId && !!wsId && onboardingDone,
    queryFn: async () => {
      const [versions, strategies] = await Promise.all([
        growthDb
          .from("growth_plan_versions")
          .select("id,status")
          .eq("org_id", orgId!)
          .eq("workspace_id", wsId!)
          .in("status", ["draft", "approved"])
          .limit(50),
        growthDb
          .from("growth_strategies")
          .select("id", { count: "exact", head: true })
          .eq("org_id", orgId!)
          .eq("workspace_id", wsId!),
      ]);
      if (versions.error) throw versions.error;
      if (strategies.error) throw strategies.error;
      const approved = (versions.data ?? [])
        .filter((v) => v.status === "approved")
        .map((v) => v.id);
      let unstarted = 0;
      if (approved.length) {
        const open = await growthDb
          .from("growth_initiatives")
          .select("id", { count: "exact", head: true })
          .eq("org_id", orgId!)
          .eq("workspace_id", wsId!)
          .in("plan_version_id", approved)
          .is("project_id", null)
          .not("status", "in", "(completed,cancelled)");
        if (open.error) throw open.error;
        unstarted = open.count ?? 0;
      }
      return {
        strategies: strategies.count ?? 0,
        drafts: (versions.data ?? []).filter((v) => v.status === "draft").length,
        approved: approved.length,
        unstarted,
      };
    },
  });

/** One recommended action at the top of Home; same records and warnings as the rest of the page. */
export function NextStep({ counts }: { counts: NextStepCounts }) {
  const o = useOrg();
  const { t } = useI18n();
  const signals = useQuery(growthSignalsOptions(o.org?.id, o.workspace));
  const goal = useQuery(activeGoalOptions(o.org?.id, o.workspace?.id));
  const answers = useQuery({
    queryKey: ["next-step-answers", o.org?.id, o.workspace?.id],
    enabled: !!o.org && !!o.workspace && counts.onboardingDone,
    queryFn: async () => {
      const r = await supabase
        .from("business_facts")
        .select("key")
        .eq("org_id", o.org!.id)
        .eq("workspace_id", o.workspace!.id)
        .eq("source_ref", ANSWER_SOURCE)
        .eq("verified", true)
        .limit(200);
      if (r.error) throw r.error;
      return overallProgress(
        (r.data ?? []).map((f) => ({
          key: f.key,
          value: "",
          verified: true,
          source_type: "user",
          source_ref: ANSWER_SOURCE,
        })),
      );
    },
  });
  const plan = useQuery(planStateOptions(o.org?.id, o.workspace?.id, counts.onboardingDone));
  const firstTask = useQuery({
    queryKey: ["next-step-task", o.org?.id, o.workspace?.id],
    enabled: !!o.org && !!o.workspace && counts.onboardingDone,
    queryFn: async () => {
      const r = await supabase
        .from("tasks")
        .select("id,title,due_date,priority,created_at")
        .eq("org_id", o.org!.id)
        .eq("workspace_id", o.workspace!.id)
        .not("status", "in", "(done,cancelled)")
        .order("due_date", { ascending: true, nullsFirst: false })
        .order("created_at")
        .order("id")
        .limit(25);
      if (r.error) throw r.error;
      const first = r.data?.[0];
      if (!first) return null;
      // Among the tasks due on the earliest day, the same order as the task list.
      return r.data.filter((x) => x.due_date === first.due_date).sort(sameDayOrder)[0] ?? first;
    },
  });
  if (signals.isLoading || goal.isLoading || plan.isLoading || firstTask.isLoading)
    return (
      <p
        role="status"
        className="mb-6 rounded-xl border border-border p-5 text-sm text-muted-foreground"
      >
        {t("gx.next.loading")}
      </p>
    );
  const { primary, alternatives } = nextSteps({
    ...counts,
    canEdit: can(o.workspaceRole, "profile.edit"),
    canConfirm: can(o.workspaceRole, "profile.confirm"),
    canDecide: can(o.workspaceRole, "approvals.decide"),
    canUseAi: can(o.workspaceRole, "ai.use"),
    // A failed read is unknown, never "no goal" or "no warnings".
    hasActiveGoal: goal.isSuccess ? goal.data : null,
    understanding: answers.isSuccess ? answers.data : null,
    // Unknown stays unknown: a failed read never turns into "no plan" or "no tasks".
    plan: plan.isSuccess ? plan.data : null,
    ...(firstTask.isSuccess
      ? {
          firstTask: firstTask.data
            ? { title: taskDisplayTitle({ title: firstTask.data.title }, t) }
            : null,
        }
      : {}),
    signals: (signals.data ?? []).filter((s) => !HOME_DUPLICATES.has(s.code)),
  });
  const title = (s: Step) =>
    s.signal
      ? t(`signal.${s.signal.code}.title` as MessageKey, s.vars)
      : t(`gx.step.${s.code}.title` as MessageKey, s.vars);
  const why = (s: Step) =>
    s.signal
      ? `${t(`sx.${s.signal.code}.why` as MessageKey)} ${t(`sx.${s.signal.code}.do` as MessageKey)}`
      : t(`gx.step.${s.code}.why` as MessageKey, s.vars);
  const cta = (s: Step) =>
    s.signal ? t("gx.step.signal.cta") : t(`gx.step.${s.code}.cta` as MessageKey);
  return (
    <section
      aria-labelledby="next-step-title"
      className={cn(
        "mb-6 rounded-xl border bg-card p-5 sm:p-6",
        primary.urgent ? "border-warning/50" : "border-primary/30",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
            primary.urgent ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary",
          )}
        >
          <Compass className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="section-label mb-1">
            {t("gx.next.label")}
            {primary.urgent && (
              <span className="ml-2 font-medium text-warning">· {t("gx.next.urgent")}</span>
            )}
          </p>
          <h2 id="next-step-title" className="text-lg font-semibold leading-snug">
            {title(primary)}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            <span className="sr-only">{t("gx.next.why")} </span>
            {why(primary)}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button className="min-h-11" asChild>
              {primary.plan ? (
                <Link to="/app/onboarding" search={{ section: "plan" }}>
                  {cta(primary)} <ArrowRight />
                </Link>
              ) : (
                <Link to={primary.to}>
                  {cta(primary)} <ArrowRight />
                </Link>
              )}
            </Button>
            <Button variant="outline" className="min-h-11" asChild>
              <Link to="/app/growth-officer">{t("gx.next.ask")}</Link>
            </Button>
          </div>
        </div>
      </div>
      {!!alternatives.length && (
        <div className="mt-5 border-t border-border pt-4">
          <p className="mb-2 text-xs font-medium text-muted-foreground">{t("gx.next.or")}</p>
          <ul className="space-y-1">
            {alternatives.map((s, i) => (
              <li key={`${s.code}-${s.signal?.id ?? i}`}>
                <Link
                  to={s.to}
                  className="group flex min-h-10 items-center justify-between gap-3 rounded-md px-2 py-2 text-sm hover:bg-muted"
                >
                  <span className="min-w-0 break-words">{title(s)}</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-4 text-2xs text-muted-foreground">{t("gx.next.basis")}</p>
    </section>
  );
}
