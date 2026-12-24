import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { customerTaskState } from "@/lib/customer-work";
import { localDay } from "@/lib/execution";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
export function FollowupStatus({
  orgId,
  wsId,
  taskId,
  noLongerFit,
}: {
  orgId: string;
  wsId: string;
  taskId: string;
  noLongerFit: boolean;
}) {
  const { t, tag } = useI18n();
  const q = useQuery({
    queryKey: ["lead-followup-status", orgId, wsId, taskId],
    queryFn: async () => {
      const r = await supabase
        .from("tasks")
        .select("id,title,status,due_date")
        .eq("id", taskId)
        .eq("org_id", orgId)
        .eq("workspace_id", wsId)
        .maybeSingle();
      if (r.error) throw r.error;
      return r.data;
    },
  });
  return (
    <div className="space-y-1 text-xs text-muted-foreground">
      {q.isLoading ? (
        <p role="status">{t("lead.taskLoading")}</p>
      ) : q.isError || !q.data ? (
        <div role="alert">
          <p>{t("lead.taskUnknown")}</p>
          <Button variant="link" size="sm" onClick={() => void q.refetch()}>
            {t("lead.retry")}
          </Button>
        </div>
      ) : (
        <p>
          {q.data.title} ·{" "}
          {t(
            `marketing.care.state.${customerTaskState(q.data.status, q.data.due_date, localDay())}`,
          )}
          {q.data.due_date
            ? ` · ${new Date(`${q.data.due_date}T12:00:00`).toLocaleDateString(tag)}`
            : ""}
        </p>
      )}
      {noLongerFit && <p>{t("lead.taskAfterRejection")}</p>}
      <p>{t("lead.draftOnly")}</p>
    </div>
  );
}
