import { useQuery } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type {
  LeadDatabase,
  LeadSubmissionRow,
  LeadDecisionRow,
  LeadFollowupRow,
} from "@/lib/lead-contract";
import { collectPages } from "@/lib/pagination";
import { contactEvents } from "@/lib/crm-history";
import { browserEnvironment } from "@/lib/environment";
import { customerTaskState } from "@/lib/customer-work";
import { localDay } from "@/lib/execution";
import { STAGES, type Stage } from "@/lib/pipeline";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
const leadDb = supabase as unknown as SupabaseClient<LeadDatabase>;
export function ContactHistory({
  orgId,
  wsId,
  contactId,
}: {
  orgId: string;
  wsId: string;
  contactId: string;
}) {
  const { t, tag } = useI18n();
  const staging = browserEnvironment(import.meta.env["VITE_APP_ENVIRONMENT"]) === "staging";
  const q = useQuery({
    queryKey: ["crm-history", orgId, wsId, contactId],
    queryFn: async () => {
      const c = await supabase
        .from("crm_contacts")
        .select("id,name,status")
        .eq("id", contactId)
        .eq("org_id", orgId)
        .eq("workspace_id", wsId)
        .maybeSingle();
      if (c.error || !c.data) throw new Error("Contact unavailable");
      const watermark = new Date().toISOString();
      const deals = await collectPages(async (cursor, size) => {
        let query = supabase
          .from("crm_deals")
          .select("id,title,stage,contact_id,created_at")
          .eq("contact_id", contactId)
          .eq("org_id", orgId)
          .eq("workspace_id", wsId)
          .lte("created_at", watermark)
          .order("id")
          .limit(size);
        if (cursor) query = query.gt("id", cursor);
        return query;
      });
      // Full scoped task read keeps linked internal work available without guessing from titles.
      const tasks = await collectPages(async (cursor, size) => {
        let query = supabase
          .from("tasks")
          .select("id,title,status,labels,created_at")
          .eq("org_id", orgId)
          .eq("workspace_id", wsId)
          .lte("created_at", watermark)
          .order("id")
          .limit(size);
        if (cursor) query = query.gt("id", cursor);
        return query;
      });
      let submissions: LeadSubmissionRow[] = [];
      const decisions: LeadDecisionRow[] = [];
      const followups: LeadFollowupRow[] = [];
      if (staging) {
        submissions = await collectPages(async (cursor, size) => {
          let query = leadDb
            .from("lead_submissions")
            .select("*")
            .eq("contact_id", contactId)
            .eq("org_id", orgId)
            .eq("workspace_id", wsId)
            .lte("created_at", watermark)
            .order("id")
            .limit(size);
          if (cursor) query = query.gt("id", cursor);
          return query;
        });
        for (let i = 0; i < submissions.length; i += 100) {
          const ids = submissions.slice(i, i + 100).map((s) => s.id);
          decisions.push(
            ...(await collectPages(async (cursor, size) => {
              let query = leadDb
                .from("lead_decisions")
                .select("*")
                .in("submission_id", ids)
                .eq("org_id", orgId)
                .eq("workspace_id", wsId)
                .lte("created_at", watermark)
                .order("id")
                .limit(size);
              if (cursor) query = query.gt("id", cursor);
              return query;
            })),
          );
          followups.push(
            ...(await collectPages(async (cursor, size) => {
              let query = leadDb
                .from("lead_followups")
                .select("*")
                .in("submission_id", ids)
                .eq("org_id", orgId)
                .eq("workspace_id", wsId)
                .lte("created_at", watermark)
                .order("id")
                .limit(size);
              if (cursor) query = query.gt("id", cursor);
              return query;
            })),
          );
        }
      }
      return {
        contact: c.data,
        events: contactEvents(contactId, submissions, decisions, deals, tasks, followups),
      };
    },
  });
  if (q.isLoading) return <p role="status">{t("marketing.crm.historyLoading")}</p>;
  if (q.isError || !q.data)
    return (
      <div role="alert">
        <p>{t("marketing.crm.historyFailed")}</p>
        <Button variant="outline" onClick={() => void q.refetch()}>
          {t("lead.retry")}
        </Button>
      </div>
    );
  const label = (kind: "enquiry" | "decision" | "sale" | "task") =>
    t(`marketing.crm.event.${kind}`);
  return (
    <div className="space-y-3">
      <p className="font-medium">{q.data.contact.name}</p>
      <p className="text-sm text-muted-foreground">{t("marketing.crm.historyNote")}</p>
      {!staging && (
        <p className="text-xs text-muted-foreground">
          {t("marketing.crm.historyLeadsUnavailable")}
        </p>
      )}
      {!q.data.events.length ? (
        <p>{t("marketing.crm.historyEmpty")}</p>
      ) : (
        <ol className="space-y-3">
          {q.data.events.map((e) => (
            <li key={e.id} className="border-l-2 border-border pl-3">
              <p className="text-sm font-medium">
                {label(e.kind)} · {new Date(e.at).toLocaleString(tag)}
              </p>
              <p className="whitespace-pre-wrap break-words text-sm">{e.text || "—"}</p>
              {e.state && (
                <p className="text-xs text-muted-foreground">
                  {t("marketing.crm.currentState")}:{" "}
                  {e.kind === "decision"
                    ? t(`lead.${e.state === "qualified" ? "qualified" : "not_fit"}`)
                    : e.kind === "task"
                      ? t(`marketing.care.state.${customerTaskState(e.state, null, localDay())}`)
                      : STAGES.includes(e.state as Stage)
                        ? t(`marketing.crm.stage.${e.state as Stage}`)
                        : e.state}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
      <Button variant="outline" asChild>
        <Link to="/app/leads">{t("lead.title")}</Link>
      </Button>
    </div>
  );
}
