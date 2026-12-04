import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Building2, Pencil, ShieldCheck, Target } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useOrg } from "@/lib/org-context";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

/** Days from today until a due date, never negative; null when there is no date. */
export function daysLeft(due: string | null, now = new Date()): number | null {
  if (!due) return null;
  const ms = new Date(`${due.slice(0, 10)}T23:59:59`).getTime() - now.getTime();
  return Number.isFinite(ms) ? Math.max(0, Math.ceil(ms / 86_400_000)) : null;
}

/**
 * The first thing an owner sees: which business this is, what it does and the goal it works towards.
 * Reads the business's own profile and active goal; shows a calm invitation when nothing is set yet.
 */
export function BusinessIdentity() {
  const o = useOrg();
  const { t, tag } = useI18n();
  const q = useQuery({
    queryKey: ["business-identity", o.org?.id, o.workspace?.id],
    enabled: !!o.org && !!o.workspace,
    queryFn: async () => {
      const [profile, goal] = await Promise.all([
        supabase
          .from("business_profiles")
          .select("industry,description,website,monthly_budget_eur,onboarding_completed_at")
          .eq("org_id", o.org!.id)
          .eq("workspace_id", o.workspace!.id)
          .maybeSingle(),
        supabase
          .from("growth_goals")
          .select("id,title,due_date,target,current_value")
          .eq("org_id", o.org!.id)
          .eq("workspace_id", o.workspace!.id)
          .eq("status", "active")
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);
      if (profile.error) throw profile.error;
      if (goal.error) throw goal.error;
      return { profile: profile.data, goal: goal.data };
    },
  });
  if (!q.data) return null;
  const { profile, goal } = q.data;
  const days = goal ? daysLeft(goal.due_date) : null;
  const hasProfile = !!(profile?.description || profile?.industry);
  return (
    <section
      aria-label={t("ux.id.eyebrow")}
      className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="grid gap-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <p className="section-label flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            {t("ux.id.eyebrow")}
          </p>
          <h2 className="mt-2 truncate text-2xl font-semibold tracking-tight">
            {o.workspace?.name}
          </h2>
          {(profile?.industry || profile?.website) && (
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {[profile?.industry, profile?.website?.replace(/^https?:\/\//, "")]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
          {hasProfile ? (
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-foreground/80">
              {profile?.description}
            </p>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">{t("ux.id.noProfile")}</p>
          )}
          <Button
            variant={hasProfile ? "ghost" : "default"}
            size="sm"
            className={hasProfile ? "mt-3 px-0" : "mt-4"}
            asChild
          >
            <Link to={hasProfile ? "/app/profile" : "/app/onboarding"}>
              {hasProfile && <Pencil />}
              {hasProfile ? t("ux.id.edit") : t("ux.id.start")}
            </Link>
          </Button>
        </div>
        <div className="min-w-0 rounded-lg bg-muted/50 p-4">
          <p className="section-label flex items-center gap-2">
            <Target className="h-3.5 w-3.5 shrink-0" />
            {t("ux.id.goal")}
          </p>
          {goal ? (
            <>
              <p className="mt-2 text-base font-semibold leading-snug">{goal.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {[
                  goal.target != null && goal.current_value != null
                    ? t("ux.id.progress", {
                        c: goal.current_value.toLocaleString(tag),
                        t: goal.target.toLocaleString(tag),
                      })
                    : null,
                  days != null ? t("ux.id.daysLeft", { n: days }) : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 text-sm text-muted-foreground">{t("ux.id.noGoal")}</p>
              <Button size="sm" variant="outline" className="mt-3" asChild>
                <Link to="/app/goals">{t("ux.id.setGoal")}</Link>
              </Button>
            </>
          )}
          {profile?.monthly_budget_eur != null && (
            <p className="mt-3 text-xs text-muted-foreground">
              {t("ux.id.budget")}:{" "}
              <strong className="text-foreground">
                {profile.monthly_budget_eur.toLocaleString(tag, {
                  style: "currency",
                  currency: "EUR",
                  maximumFractionDigits: 0,
                })}
              </strong>
            </p>
          )}
        </div>
      </div>
      <p className="mt-4 flex items-start gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
        {t("ux.id.control")}
      </p>
    </section>
  );
}
