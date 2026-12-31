import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { useOrg } from "@/lib/org-context";
import { planNotice } from "@/lib/plan-status";
import { cn } from "@/lib/utils";

/**
 * Tells a business up front that its trial is ending or over, instead of letting the first AI request fail.
 * A failed read shows nothing: the server check before AI work stays the authority.
 */
export function PlanNotice() {
  const o = useOrg();
  const { t, tag } = useI18n();
  const { pathname } = useLocation();
  const orgId = o.org?.id;
  const q = useQuery({
    queryKey: ["plan-status", orgId],
    enabled: !!orgId,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const r = await supabase
        .from("subscriptions")
        .select("status,trial_ends_at")
        .eq("org_id", orgId!)
        .maybeSingle();
      if (r.error) throw r.error;
      return r.data;
    },
  });
  const notice = q.isSuccess ? planNotice(q.data) : null;
  if (!notice || pathname === "/app/billing") return null;
  const date = notice.date ? new Date(notice.date).toLocaleDateString(tag) : "";
  const urgent = notice.kind !== "trial_ending";
  return (
    <div
      role="status"
      className={cn(
        "mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border px-4 py-3 text-sm",
        urgent ? "border-warning/40 bg-warning/10" : "border-border bg-muted/40",
      )}
    >
      <p className="min-w-0">
        {notice.kind === "trial_ended"
          ? t("account.billing.trialEnded", { date })
          : notice.kind === "trial_ending"
            ? t("account.plan.trialEnding", { n: notice.days ?? 0, date })
            : t("account.plan.inactive")}
      </p>
      <Link
        to="/app/billing"
        className="shrink-0 font-medium text-primary underline-offset-4 hover:underline"
      >
        {t("account.plan.view")}
      </Link>
    </div>
  );
}
