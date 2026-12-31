// Advertising accounts (proposal 0125): link Google Ads, Meta (Facebook and Instagram) and ChatGPT Ads, set the
// highest daily budget Upnova may ever use, and choose what Upnova may do. Linking alone never places an ad:
// every campaign is prepared paused and goes live only after an administrator approves that exact action.
import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusChip } from "@/components/app/status";
import { growthDb } from "@/lib/pending-schema";
import { useI18n } from "@/lib/i18n";
import { HelpHint } from "@/components/app/help";
import type { MessageKey } from "@/lib/i18n/messages";
import { AD_PROVIDERS, type AdProvider } from "@/lib/ads/spec";
import { adErrorText } from "@/lib/ads/error-text";
import {
  adsAvailability,
  connectAdAccount,
  completeGoogleIntegration,
  disconnectIntegration,
  startGoogleIntegration,
} from "@/lib/integrations.functions";
import { hubKey, hubOptions, type HubConnection } from "./hub-data";
import { GooglePropertyPicker } from "./google-property-picker";
import type { GoogleSelection } from "@/lib/integrations/google-properties";
import { waitForGooglePopup } from "@/lib/integrations/google-popup";
import { connectionErrorText } from "@/lib/integrations/error-text";

const AD_LEVELS = ["read", "draft", "publish", "budget"];

export function AdAccounts({
  orgId,
  workspaceId,
  canManage,
}: {
  orgId: string;
  workspaceId: string;
  canManage: boolean;
}) {
  const { t } = useI18n();
  const hub = useQuery(hubOptions(orgId, workspaceId));
  const availability = useServerFn(adsAvailability);
  const ready = useQuery({
    queryKey: ["ads-availability"],
    queryFn: () => availability(),
    staleTime: 300_000,
  });
  return (
    <section
      id="integration-ads"
      className="mb-8 scroll-mt-24"
      aria-labelledby="integration-ads-title"
    >
      <h2 id="integration-ads-title" className="text-base font-semibold">
        {t("ads.title")} <HelpHint term="paused" />
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{t("ads.desc")}</p>
      {hub.isError && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {t("ads.loadFailed")}{" "}
          <button type="button" className="underline" onClick={() => void hub.refetch()}>
            {t("pages.int.retry")}
          </button>
        </p>
      )}
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {AD_PROVIDERS.map((provider) => (
          <AdAccountCard
            key={provider}
            provider={provider}
            orgId={orgId}
            workspaceId={workspaceId}
            canManage={canManage}
            loading={hub.isLoading || ready.isLoading}
            // Unknown availability is never shown as "waiting": only a confirmed answer says so.
            available={ready.data ? ready.data[provider] : null}
            connection={hub.data?.connections.find((c) => c.connector_key === provider) ?? null}
          />
        ))}
      </div>
    </section>
  );
}

function AdAccountCard({
  provider,
  orgId,
  workspaceId,
  canManage,
  loading,
  available,
  connection,
}: {
  provider: AdProvider;
  orgId: string;
  workspaceId: string;
  canManage: boolean;
  loading: boolean;
  available: boolean | null;
  connection: HubConnection | null;
}) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const connect = useServerFn(connectAdAccount),
    disconnect = useServerFn(disconnectIntegration),
    startGoogle = useServerFn(startGoogleIntegration),
    completeGoogle = useServerFn(completeGoogleIntegration);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState("");
  const [account, setAccount] = useState("");
  const [page, setPage] = useState("");
  const [instagram, setInstagram] = useState("");
  const [cap, setCap] = useState("");
  const [selection, setSelection] = useState<GoogleSelection | null>(null);
  const popup = useRef<Window | null>(null);
  const name = t(`ads.name.${provider}` as MessageKey);
  const status = connection?.status ?? "not_configured";
  const linked = status !== "not_configured" && status !== "disabled";
  const mayAct = !!connection && AD_LEVELS.every((l) => connection.granted_levels.includes(l));
  const refresh = () => void qc.invalidateQueries({ queryKey: hubKey(orgId, workspaceId) });

  async function guarded(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
    } catch {
      toast.error(t("pages.int.notComplete"));
    } finally {
      setBusy(false);
      refresh();
    }
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (provider === "google_ads") return void google();
    void guarded(async () => {
      const r = await connect({
        data:
          provider === "openai_ads"
            ? { connector: "openai_ads", workspaceId, token: token.trim() }
            : {
                connector: "meta_ads",
                workspaceId,
                token: token.trim(),
                adAccountId: account.trim(),
                pageId: page.trim(),
                ...(instagram.trim() ? { instagramUserId: instagram.trim() } : {}),
              },
      });
      if (!r.ok)
        return void toast.error(
          adErrorText(connectionErrorText(r.error, t), (k, v) => t(k as MessageKey, v)),
        );
      setToken("");
      setOpen(false);
      if (r.data.status === "connected") toast.success(t("pages.int.connected", { name }));
      else toast.error(t("ads.lacksPermission", { name, missing: r.data.missing.join(", ") }));
    });
  };
  async function google() {
    if (busy) return;
    const win = window.open("about:blank", "", "width=600,height=760");
    if (!win) return void toast.error(t("pages.int.g.popupBlocked"));
    popup.current = win;
    setBusy(true);
    try {
      const start = await startGoogle({
        data: { workspaceId, connector: "google_ads", origin: window.location.origin },
      });
      if (!start.ok) {
        win.close();
        return void toast.error(start.error);
      }
      const completion = waitForGooglePopup(win, start.data.state);
      win.location.assign(start.data.url);
      const returned = await completion;
      if (returned.error || !returned.code) return void toast.info(t("pages.int.g.cancelled"));
      const result = await completeGoogle({ data: { code: returned.code, state: returned.state } });
      if (!result.ok) return void toast.error(result.error);
      setSelection(result.data);
      setOpen(false);
    } catch {
      win.close();
      toast.error(t("pages.int.g.popupClosed"));
    } finally {
      setBusy(false);
      popup.current = null;
    }
  }
  const saveCap = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(cap.replace(",", "."));
    if (!connection || !(value > 0) || value > 100000) return void toast.error(t("ads.capInvalid"));
    void guarded(async () => {
      const r = await growthDb.rpc("set_ad_budget_cap", {
        _connection: connection.id,
        _cap: Math.round(value * 100) / 100,
      });
      if (r.error) return void toast.error(t("ads.capFailed"));
      setCap("");
      toast.success(t("ads.capSaved"));
    });
  };
  const setLevels = (allow: boolean) =>
    void guarded(async () => {
      if (!connection) return;
      const r = await growthDb.rpc("set_integration_levels", {
        _connection: connection.id,
        _levels: allow ? AD_LEVELS : ["read"],
      });
      if (r.error) toast.error(t("ads.levelsFailed"));
      else toast.success(t(allow ? "ads.levelsOn" : "ads.levelsOff"));
    });

  return (
    <article className="min-w-0 rounded-xl border border-border bg-card p-5">
      <div className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <h3 className="min-w-0 text-sm font-semibold">{name}</h3>
        <StatusChip status={loading ? "pending" : status} />
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {t(`ads.about.${provider}` as MessageKey)}
      </p>
      {connection?.account_label && linked && (
        <p className="mt-2 text-xs font-medium">{connection.account_label}</p>
      )}
      {connection?.last_error && (
        <p role="alert" className="mt-2 text-2xs text-destructive">
          {connectionErrorText(connection.last_error, t)}
        </p>
      )}
      {!loading && available === false && !linked && (
        <p className="mt-3 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
          {t(`ads.waiting.${provider}` as MessageKey)}
        </p>
      )}
      {selection && (
        <div className="mt-3 text-xs">
          <GooglePropertyPicker
            selection={selection}
            onSaved={() => {
              setSelection(null);
              toast.success(t("pages.int.connected", { name }));
              refresh();
            }}
            onCancel={() => setSelection(null)}
          />
        </div>
      )}
      {linked && connection && (
        <div className="mt-4 space-y-3 border-t border-border pt-3 text-xs">
          <p>
            <span className="font-medium">{t("ads.cap")}:</span>{" "}
            {connection.daily_budget_cap != null
              ? t("ads.capValue", { n: String(connection.daily_budget_cap) })
              : t("ads.capNone")}
          </p>
          {canManage && (
            <form onSubmit={saveCap} className="flex items-end gap-2">
              <label className="min-w-0 flex-1">
                <span className="mb-1 block text-2xs font-medium">{t("ads.capLabel")}</span>
                <Input
                  inputMode="decimal"
                  value={cap}
                  placeholder={t("ads.capPh")}
                  onChange={(e) => setCap(e.target.value)}
                  className="h-9"
                />
              </label>
              <Button type="submit" size="sm" variant="outline" disabled={busy || !cap.trim()}>
                {t("ads.capSave")}
              </Button>
            </form>
          )}
          <p className="text-muted-foreground">{t(mayAct ? "ads.mayAct" : "ads.mayNotAct")}</p>
          {canManage && (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => setLevels(!mayAct)}
              >
                {t(mayAct ? "ads.levelsTurnOff" : "ads.levelsTurnOn")}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={busy}
                onClick={() =>
                  void guarded(async () => {
                    const r = await disconnect({ data: { workspaceId, connector: provider } });
                    if (!r.ok) toast.error(connectionErrorText(r.error, t));
                    else toast.success(t("ads.disconnected", { name }));
                  })
                }
              >
                {t("ads.disconnect")}
              </Button>
            </div>
          )}
        </div>
      )}
      {!linked && !selection && available !== false && !loading && (
        <div className="mt-4 border-t border-border pt-3 text-xs">
          {!canManage ? (
            <p className="text-muted-foreground">{t("ads.adminOnly")}</p>
          ) : !open ? (
            <Button
              size="sm"
              disabled={busy}
              onClick={() => (provider === "google_ads" ? void google() : setOpen(true))}
            >
              {t("ads.connect", { name })}
            </Button>
          ) : (
            <form onSubmit={submit} className="space-y-2">
              <p className="text-muted-foreground">{t(`ads.how.${provider}` as MessageKey)}</p>
              <label className="block">
                <span className="mb-1 block text-2xs font-medium">{t("ads.f.token")}</span>
                <Input
                  type="password"
                  autoComplete="off"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  required
                />
              </label>
              {provider === "meta_ads" && (
                <>
                  <label className="block">
                    <span className="mb-1 block text-2xs font-medium">{t("ads.f.account")}</span>
                    <Input
                      inputMode="numeric"
                      value={account}
                      onChange={(e) => setAccount(e.target.value)}
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-2xs font-medium">{t("ads.f.page")}</span>
                    <Input
                      inputMode="numeric"
                      value={page}
                      onChange={(e) => setPage(e.target.value)}
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-2xs font-medium">{t("ads.f.instagram")}</span>
                    <Input
                      inputMode="numeric"
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                    />
                  </label>
                </>
              )}
              <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={busy || !token.trim()}>
                  {t("ads.save")}
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
                  {t("ads.cancel")}
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </article>
  );
}
