// Signed inbound webhooks (proposal 0097): admins create one per metric and see the secret once; everyone with
// access sees status and recent deliveries, including refusals, so nothing silently disappears.
import { useState } from "react";
import { IntegrationReadState } from "@/components/integrations/integration-read-state";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Webhook } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusChip } from "@/components/app/status";
import { useOrg } from "@/lib/org-context";
import { can } from "@/lib/permissions";
import { useI18n } from "@/lib/i18n";
import { MESSAGES, type MessageKey } from "@/lib/i18n/messages";
import { WEBHOOK_TOOLS, type WebhookTool } from "@/lib/integrations/webhook";
import { createInboundWebhook, revokeInboundWebhook } from "@/lib/webhooks.functions";

type Hook = {
  id: string;
  label: string;
  tool: string;
  metric_id: string;
  revoked_at: string | null;
  last_received_at: string | null;
  last_error: string | null;
  received_count: number;
};
type Delivery = {
  id: string;
  webhook_id: string;
  event_id: string | null;
  outcome: string;
  detail: string;
  received_at: string;
};
const TOOL_NAME: Record<WebhookTool, string> = {
  zapier: "Zapier",
  make: "Make",
  n8n: "n8n",
  custom: "Custom",
};
const db = supabase as unknown as { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any

export function InboundWebhooks() {
  const o = useOrg();
  const { t, locale } = useI18n();
  const qc = useQueryClient();
  const admin = can(o.workspaceRole, "integrations.manage");
  const create = useServerFn(createInboundWebhook);
  const revoke = useServerFn(revokeInboundWebhook);
  const [metric, setMetric] = useState("");
  const [tool, setTool] = useState<WebhookTool>("zapier");
  const [label, setLabel] = useState("");
  const [fresh, setFresh] = useState<{ id: string; secret: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const key = ["inbound-webhooks", o.org?.id, o.workspace?.id];
  const q = useQuery({
    queryKey: key,
    enabled: !!o.workspace,
    queryFn: async () => {
      const ws = o.workspace!.id;
      const [m, h, d] = await Promise.all([
        supabase
          .from("metric_definitions")
          .select("id,label")
          .eq("workspace_id", ws)
          .eq("archived", false)
          .order("label"),
        db
          .from("integration_webhooks")
          .select("id,label,tool,metric_id,revoked_at,last_received_at,last_error,received_count")
          .eq("workspace_id", ws)
          .order("created_at", { ascending: false }),
        db
          .from("integration_webhook_deliveries")
          .select("id,webhook_id,event_id,outcome,detail,received_at")
          .eq("workspace_id", ws)
          .order("received_at", { ascending: false })
          .limit(10),
      ]);
      if (h.error?.code === "42P01" || h.error?.code === "PGRST205") return null;
      if (m.error) throw m.error;
      if (h.error) throw h.error;
      return {
        metrics: m.data ?? [],
        hooks: (h.data ?? []) as Hook[],
        deliveries: (d.data ?? []) as Delivery[],
        deliveriesFailed: !!d.error,
      };
    },
  });
  if (q.isLoading || q.isError)
    return (
      <IntegrationReadState
        loading={q.isLoading}
        error={q.isError}
        message="pages.int.connectionsFailed"
        onRetry={() => void q.refetch()}
      />
    );
  if (q.data === null) return null;
  const metrics = q.data?.metrics ?? [];
  const code = (c: string) => {
    const k = `wh.d.${c}`;
    return k in MESSAGES.en ? t(k as MessageKey) : c;
  };
  const metricName = (id: string) => metrics.find((x) => x.id === id)?.label ?? "—";
  const url = (id: string) =>
    `${typeof window === "undefined" ? "" : window.location.origin}/api/public/integrations/webhook/${id}`;
  const onCreate = async () => {
    if (!metric || !label.trim() || busy) return;
    setBusy(true);
    try {
      const r = await create({ data: { metricId: metric, tool, label } });
      if (!r.ok) toast.error(t("wh.failed"));
      else {
        setFresh(r.data);
        setLabel("");
        await qc.invalidateQueries({ queryKey: key });
      }
    } catch {
      toast.error(t("wh.failed"));
    } finally {
      setBusy(false);
    }
  };
  const onRevoke = async (id: string) => {
    if (busy || !window.confirm(t("wh.revokeConfirm"))) return;
    setBusy(true);
    try {
      const r = await revoke({ data: { id } });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      if (fresh?.id === id) setFresh(null);
      await qc.invalidateQueries({ queryKey: key });
    } catch {
      toast.error(t("wh.failed"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section
      aria-labelledby="wh-title"
      className="mb-8 rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-start gap-3">
        <Webhook className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
        <div className="min-w-0">
          <h2 id="wh-title" className="text-sm font-semibold">
            {t("wh.title")}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">{t("wh.body")}</p>
        </div>
      </div>
      <IntegrationReadState
        loading={false}
        error={!!q.data?.deliveriesFailed}
        message="pages.int.connectionsFailed"
        onRetry={() => void q.refetch()}
      />
      {admin ? (
        metrics.length ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto] sm:items-end">
            <label className="grid gap-1 text-xs">
              {t("wh.metric")}
              <select
                className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
              >
                <option value="">—</option>
                {metrics.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-xs">
              {t("wh.tool")}
              <select
                className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                value={tool}
                onChange={(e) => setTool(e.target.value as WebhookTool)}
              >
                {WEBHOOK_TOOLS.map((x) => (
                  <option key={x} value={x}>
                    {TOOL_NAME[x]}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-xs">
              {t("wh.label")}
              <Input value={label} maxLength={80} onChange={(e) => setLabel(e.target.value)} />
            </label>
            <Button size="sm" disabled={busy || !metric || !label.trim()} onClick={onCreate}>
              {t("wh.create")}
            </Button>
          </div>
        ) : (
          <p className="mt-4 text-xs text-muted-foreground">{t("wh.noMetrics")}</p>
        )
      ) : (
        <p className="mt-4 text-xs text-muted-foreground">{t("wh.adminOnly")}</p>
      )}
      {fresh && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-primary/40 bg-primary/5 p-3 text-xs"
        >
          <p className="font-medium">{t("wh.secretOnce")}</p>
          <dl className="mt-2 grid gap-1">
            <dt className="text-muted-foreground">{t("wh.url")}</dt>
            <dd className="break-all font-mono">{url(fresh.id)}</dd>
            <dt className="text-muted-foreground">{t("wh.secret")}</dt>
            <dd className="break-all font-mono" data-testid="wh-secret">
              {fresh.secret}
            </dd>
          </dl>
          <p className="mt-2 text-muted-foreground">{t("wh.howTo")}</p>
        </div>
      )}
      <ul className="mt-4 divide-y divide-border">
        {(q.data?.hooks ?? []).map((h) => (
          <li
            key={h.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 py-3 text-xs sm:flex sm:items-center"
          >
            <div className="min-w-0 sm:flex-1">
              <p className="truncate font-medium">
                {h.label} · {TOOL_NAME[h.tool as WebhookTool] ?? h.tool} → {metricName(h.metric_id)}
              </p>
              <p className="text-muted-foreground">
                {h.received_count
                  ? t("wh.received", { n: String(h.received_count) })
                  : t("wh.neverReceived")}
                {h.last_error && !h.revoked_at
                  ? ` · ${t("wh.lastError", { e: code(h.last_error) })}`
                  : ""}
              </p>
              {!h.revoked_at && (
                <p className="break-all font-mono text-2xs text-muted-foreground">{url(h.id)}</p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <StatusChip status={h.revoked_at ? "revoked" : "active"}>
                {h.revoked_at ? t("wh.revoked") : t("wh.active")}
              </StatusChip>
              {admin && !h.revoked_at && (
                <Button size="sm" variant="outline" disabled={busy} onClick={() => onRevoke(h.id)}>
                  {t("wh.revoke")}
                </Button>
              )}
            </div>
          </li>
        ))}
        {q.data && !q.data.hooks.length && (
          <li className="py-3 text-xs text-muted-foreground">{t("wh.none")}</li>
        )}
      </ul>
      {q.data && !q.data.deliveriesFailed && (
        <>
          <h3 className="mt-4 text-xs font-semibold">{t("wh.recent")}</h3>
          {!q.data.deliveries.length && (
            <p className="mt-2 text-xs text-muted-foreground">{t("wh.noDeliveries")}</p>
          )}
          <ul className="mt-2 grid gap-1 text-xs">
            {q.data.deliveries.map((d) => (
              <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <span className="min-w-0 truncate">
                  {new Date(d.received_at).toLocaleString(locale)} · {d.event_id ?? "—"}
                  {d.detail ? ` · ${code(d.detail)}` : ""}
                </span>
                <span className="shrink-0">{t(`wh.out.${d.outcome}` as MessageKey)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
