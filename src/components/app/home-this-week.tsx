import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, ArrowUpRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useOrg } from "@/lib/org-context";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/messages";
import { decodePlatform } from "@/lib/campaign-timeline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/** Home: the posts, ads and emails planned for the coming seven days, and pieces waiting for approval. */
export function HomeThisWeek() {
  const o = useOrg();
  const { t, tag } = useI18n();
  const orgId = o.org?.id ?? "";
  const wsId = o.workspace?.id ?? "";
  const today = new Date().toISOString().slice(0, 10);
  const week = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
  const q = useQuery({
    queryKey: ["content-preview", orgId, wsId, "home-week", today],
    enabled: !!orgId && !!wsId,
    queryFn: async () => {
      const r = await supabase
        .from("content_assets")
        .select("id,title,channel,status,planned_date,campaign_id")
        .eq("org_id", orgId)
        .eq("workspace_id", wsId)
        .neq("status", "archived")
        .or(`status.eq.in_review,and(planned_date.gte.${today},planned_date.lte.${week})`)
        .order("planned_date", { ascending: true, nullsFirst: false })
        .limit(8);
      if (r.error) throw r.error;
      return r.data ?? [];
    },
  });
  const rows = q.data ?? [];
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">
            {t("tl.home.eyebrow")}
          </p>
          <h2 className="mt-1 text-lg font-semibold">{t("tl.home.title")}</h2>
        </div>
        <Button variant="ghost" size="sm" className="shrink-0" asChild>
          <Link to="/app/campaigns">
            {t("tl.home.all")} <ArrowUpRight />
          </Link>
        </Button>
      </div>
      {q.isError ? (
        <p className="mt-4 text-sm text-destructive">{t("tl.error")}</p>
      ) : q.isLoading ? (
        <p role="status" className="mt-4 text-sm text-muted-foreground">
          {t("tl.loading")}
        </p>
      ) : rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{t("tl.home.empty")}</p>
      ) : (
        <ul className="mt-4 divide-y divide-border">
          {rows.map((r) => {
            const d = decodePlatform(r.title, r.channel);
            return (
              <li key={r.id}>
                <Link
                  to="/app/content"
                  search={{ asset: r.id }}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3"
                >
                  <CalendarDays className="h-4 w-4 shrink-0 text-primary" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{d.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {t(`tl.p.${d.platform}` as MessageKey)}
                      {r.planned_date
                        ? ` · ${new Date(`${r.planned_date}T12:00:00Z`).toLocaleDateString(tag, { weekday: "long", day: "numeric", month: "short" })}`
                        : ""}
                    </span>
                  </span>
                  {r.status === "in_review" && (
                    <Badge className="shrink-0">{t("tl.s.in_review")}</Badge>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
