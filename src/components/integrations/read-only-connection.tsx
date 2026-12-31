// Read-only connection panel for one data source: health, connect/disconnect (admins), import (members),
// which provided values are tracked as metrics, and the import history.
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusChip } from "@/components/app/status";
import { growthDb } from "@/lib/pending-schema";
import { READ_ONLY_METRICS, type ReadOnlyConnector } from "@/lib/integrations/read-only";
import { useI18n } from "@/lib/i18n";
import { MESSAGES, type MessageKey } from "@/lib/i18n/messages";
import {
  connectTokenIntegration,
  disconnectIntegration,
  startGoogleIntegration,
  completeGoogleIntegration,
  pendingGoogleIntegration,
  syncIntegration,
} from "@/lib/integrations.functions";

import { connectionErrorText } from "@/lib/integrations/error-text";
import { hubKey } from "@/components/integrations/hub-data";
import { GooglePropertyPicker } from "./google-property-picker";
import type { GoogleSelection } from "@/lib/integrations/google-properties";
import { waitForGooglePopup } from "@/lib/integrations/google-popup";
export type ConnectionInfo = {
  connector_key: string;
  status: string;
  account_label: string | null;
  last_sync_at: string | null;
  last_error: string | null;
  last_checked_at: string | null;
};
export type ImportRun = {
  id: string;
  connector_key: string;
  status: string;
  created_count: number;
  corrected_count: number;
  unchanged_count: number;
  skipped_count: number;
  error: string | null;
  started_at: string;
};
type Props = {
  connector: ReadOnlyConnector;
  name: string;
  orgId: string;
  workspaceId: string;
  connection: ConnectionInfo | null;
  runs: ImportRun[];
  trackedKeys: Set<string>;
  canManage: boolean;
  canImport: boolean;
  metricsReady: boolean;
  googleReady: boolean;
  googleUnknown?: boolean;
};

const isGoogle = (c: ReadOnlyConnector) => c === "google_analytics" || c === "search_console";

export function ReadOnlyConnection({
  connector,
  name,
  orgId,
  workspaceId,
  connection,
  runs,
  trackedKeys,
  canManage,
  canImport,
  metricsReady,
  googleReady,
  googleUnknown = false,
}: Props) {
  const qc = useQueryClient();
  const { t: tx, tag } = useI18n();
  const when = (v: string | null) =>
    v
      ? new Date(v).toLocaleString(tag, {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : tx("pages.int.never");
  const metricLabel = (m: { key: string; label: string }) =>
    `pages.int.m.${m.key}` in MESSAGES.en ? tx(`pages.int.m.${m.key}` as MessageKey) : m.label;
  const connectToken = useServerFn(connectTokenIntegration),
    startGoogle = useServerFn(startGoogleIntegration),
    completeGoogle = useServerFn(completeGoogleIntegration),
    resumeGoogle = useServerFn(pendingGoogleIntegration),
    sync = useServerFn(syncIntegration),
    disconnect = useServerFn(disconnectIntegration);
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState<GoogleSelection | null>(null);
  const popup = useRef<Window | null>(null);
  useEffect(() => {
    if (!isGoogle(connector) || !canManage || !googleReady) return;
    let active = true;
    void resumeGoogle({
      data: { workspaceId, connector: connector as "google_analytics" | "search_console" },
    })
      .then((r) => {
        if (!active) return;
        if (r.ok && r.data) setSelection(r.data);
        else if (!r.ok) toast.error(r.error);
      })
      .catch(() => {
        if (active) toast.error(tx("pages.int.g.failed"));
      });
    return () => {
      active = false;
      popup.current?.close();
    };
  }, [connector, workspaceId, canManage, googleReady, resumeGoogle, tx]);
  const [secret, setSecret] = useState("");
  const [extra, setExtra] = useState(connector === "hubspot" ? "EUR" : "");
  const [busy, setBusy] = useState(false);
  const [months, setMonths] = useState(3);
  const [currency, setCurrency] = useState("EUR");
  const status = connection?.status ?? "not_configured";
  const linked = status !== "not_configured" && status !== "disabled";
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["connector-status"] });
    qc.invalidateQueries({ queryKey: ["connector-runs"] });
    qc.invalidateQueries({ queryKey: ["performance"] });
    qc.invalidateQueries({ queryKey: ["tracked-metric-keys"] });
    qc.invalidateQueries({ queryKey: hubKey(orgId, workspaceId) });
  };
  async function run<T>(
    fn: () => Promise<{ ok: true; data: T } | { ok: false; error: string; code?: string }>,
    done: (d: T) => void,
  ) {
    if (busy) return;
    setBusy(true);
    try {
      const r = await fn();
      if (r.ok) done(r.data);
      // A refused key is explained in the user's language; other server messages are shown as given.
      else
        toast.error(
          "code" in r && r.code
            ? tx(`pages.int.probe.${r.code}` as MessageKey, { name })
            : connectionErrorText(r.error, tx),
        );
    } catch {
      toast.error(tx("pages.int.notComplete"));
    } finally {
      setBusy(false);
      refresh();
    }
  }
  async function connect(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (isGoogle(connector)) {
      const win = window.open("about:blank", "", "width=600,height=760");
      if (!win) {
        toast.error(tx("pages.int.g.popupBlocked"));
        return;
      }
      popup.current = win;
      setBusy(true);
      try {
        const start = await startGoogle({
          data: {
            workspaceId,
            connector: connector as "google_analytics" | "search_console",
            origin: window.location.origin,
          },
        });
        if (!start.ok) {
          win.close();
          toast.error(start.error);
          return;
        }
        const completion = waitForGooglePopup(win, start.data.state);
        win.location.assign(start.data.url);
        const returned = await completion;
        if (returned.error || !returned.code) {
          toast.info(tx("pages.int.g.cancelled"));
          return;
        }
        const result = await completeGoogle({
          data: { code: returned.code, state: returned.state },
        });
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        setSelection(result.data);
        setOpen(false);
      } catch {
        win.close();
        toast.error(tx("pages.int.g.popupClosed"));
      } finally {
        setBusy(false);
        popup.current = null;
      }
      return;
    }
    return run(
      () =>
        connectToken({
          data: {
            workspaceId,
            connector: connector as "stripe" | "hubspot",
            token: secret.trim(),
            currency: (extra || "EUR").toUpperCase(),
          },
        }),
      (d) => {
        setSecret("");
        setOpen(false);
        if (d.status === "connected") toast.success(tx("pages.int.connected", { name }));
        else toast.error(tx("pages.int.lacksRead", { name, missing: d.missing.join(", ") }));
      },
    );
  }
  async function track(key: string, label: string, unit: string) {
    const metricKey = unit === "currency" ? `${key}_${currency.toLowerCase()}` : key;
    setBusy(true);
    const r = await growthDb.rpc("define_metric", {
      _workspace: workspaceId,
      _key: metricKey,
      _label: unit === "currency" ? `${label.replace(" (per currency)", "")} (${currency})` : label,
      _unit: unit,
      _currency: unit === "currency" ? currency : null,
      _direction: key === "gsc_position" ? "decrease" : "increase",
      _goal: null,
      _initiative: null,
    });
    setBusy(false);
    if (r.error)
      toast.error(
        r.error.message.includes("exists")
          ? tx("pages.int.alreadyTracked")
          : tx("pages.int.metricFailed"),
      );
    else toast.success(tx("pages.int.nowTracked", { label }));
    refresh();
  }
  const provided = READ_ONLY_METRICS[connector];
  const tracked = (key: string, unit: string) =>
    trackedKeys.has(unit === "currency" ? `${key}_${currency.toLowerCase()}` : key);
  return (
    <div className="mt-4 space-y-3 border-t border-border pt-3 text-2xs text-muted-foreground">
      {connection?.account_label && <p>{connection.account_label}</p>}
      <p className="font-medium text-foreground">{tx("pages.int.readOnlyLabel", { name })}</p>
      {linked && (
        <p>
          {tx("pages.int.lastImport", {
            a: when(connection?.last_sync_at ?? null),
            b: when(connection?.last_checked_at ?? null),
          })}
        </p>
      )}
      {connection?.last_error && (
        <p role="alert" className="text-destructive">
          {connectionErrorText(connection.last_error, tx)}
        </p>
      )}
      <ul className="space-y-1">
        {provided.map((m) => (
          <li key={m.key} className="flex items-center justify-between gap-2">
            <span>{metricLabel(m)}</span>
            {tracked(m.key, m.unit) ? (
              <span className="text-success">{tx("pages.int.tracked")}</span>
            ) : !metricsReady ? (
              <span>{tx("pages.int.metricsUnknown")}</span>
            ) : canImport ? (
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2 text-2xs"
                disabled={busy}
                onClick={() => track(m.key, metricLabel(m), m.unit)}
              >
                {tx("pages.int.track")}
              </Button>
            ) : (
              <span>{tx("pages.int.notTracked")}</span>
            )}
          </li>
        ))}
      </ul>
      {provided.some((m) => m.unit === "currency") && canImport && (
        <label className="flex items-center gap-2">
          {tx("pages.int.currencyNew")}{" "}
          <Input
            aria-label={tx("pages.int.currencyAria", { name })}
            value={currency}
            maxLength={3}
            onChange={(e) => setCurrency(e.target.value.toUpperCase())}
            className="h-7 w-16 text-2xs"
          />
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        {status === "connected" && canImport && (
          <>
            <select
              aria-label={tx("pages.int.monthsAria", { name })}
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="h-8 rounded-md border border-border bg-background px-2"
            >
              {[1, 3, 6, 12].map((n) => (
                <option key={n} value={n}>
                  {tx("pages.int.lastMonths", { n })}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              disabled={busy}
              onClick={() =>
                run(
                  () =>
                    sync({
                      data: { workspaceId, connector, months, requestKey: crypto.randomUUID() },
                    }),
                  (d) => {
                    if (d.status === "running") {
                      toast.info(tx("pages.int.importRunning", { name }));
                      return;
                    }
                    if (d.status === "failed") {
                      toast.error(d.message ?? tx("pages.int.importFailed"));
                      return;
                    }
                    if (d.existing) {
                      toast.info(tx("pages.int.importAlready", { name }));
                      return;
                    }
                    const summary = tx("pages.int.importDone", {
                      name,
                      c: d.created,
                      k: d.corrected,
                      u: d.unchanged,
                      s: d.skipped,
                    });
                    const t = d.untracked.length
                      ? `${summary} ${tx("pages.int.untracked", { n: d.untracked.length })}`
                      : summary;
                    if (d.status === "partial")
                      toast.warning(`${tx("pages.int.importPartial", { name })} ${t}`);
                    else toast.success(t);
                  },
                )
              }
            >
              {tx("pages.int.importNow")}
            </Button>
          </>
        )}
        {canManage && (!linked || status !== "connected" || isGoogle(connector)) && (
          <Button
            size="sm"
            variant="outline"
            disabled={busy || (isGoogle(connector) && !googleReady)}
            onClick={() => setOpen((v) => !v)}
          >
            {linked ? tx("pages.int.reconnect") : tx("pages.int.connect")}
          </Button>
        )}
        {canManage && linked && (
          <Button
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() =>
              run(
                () => disconnect({ data: { workspaceId, connector } }),
                () => toast.success(tx("pages.int.disconnected", { name })),
              )
            }
          >
            {tx("pages.int.disconnect")}
          </Button>
        )}
      </div>
      {isGoogle(connector) && !googleReady && canManage && (
        <p>{googleUnknown ? tx("pages.int.googleUnknown") : tx("pages.int.googleNotConfigured")}</p>
      )}
      {open && (
        <form onSubmit={connect} className="space-y-2 rounded-md border border-border p-3">
          {isGoogle(connector) ? (
            <p>{tx("pages.int.g.startNote")}</p>
          ) : (
            <>
              <label className="block">
                {connector === "stripe" ? tx("pages.int.stripeKey") : tx("pages.int.hubspotKey")}
                <Input
                  type="password"
                  autoComplete="off"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  required
                  className="mt-1 h-8 text-xs"
                />
              </label>
              {connector === "hubspot" && (
                <label className="block">
                  {tx("pages.int.hubspotCurrency")}
                  <Input
                    value={extra}
                    maxLength={3}
                    onChange={(e) => setExtra(e.target.value.toUpperCase())}
                    className="mt-1 h-8 w-20 text-xs"
                  />
                </label>
              )}
              <p>{tx("pages.int.keyNote")}</p>
            </>
          )}
          <Button size="sm" type="submit" disabled={busy}>
            {isGoogle(connector) ? tx("pages.int.toGoogle") : tx("pages.int.checkConnect")}
          </Button>
        </form>
      )}
      {selection && (
        <GooglePropertyPicker
          key={`${selection.workspaceId}:${selection.connector}`}
          selection={selection}
          onCancel={() => setSelection(null)}
          onSaved={(status) => {
            setSelection(null);
            refresh();
            if (status === "connected") toast.success(tx("pages.int.connected", { name }));
            else toast.error(tx("pages.int.g.noScope"));
          }}
        />
      )}
      {runs.length > 0 && (
        <div>
          <p className="font-medium text-foreground">{tx("pages.int.history")}</p>
          <ul className="mt-1 space-y-1">
            {runs.slice(0, 5).map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-2">
                <StatusChip status={r.status} />
                <span>{when(r.started_at)}</span>
                <span>
                  {tx("pages.int.runCounts", {
                    c: r.created_count,
                    k: r.corrected_count,
                    u: r.unchanged_count,
                    s: r.skipped_count,
                  })}
                </span>
                {r.error && (
                  <span className="w-full text-muted-foreground">
                    {connectionErrorText(r.error, tx)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
