// Owner-friendly channel overview: every channel grouped, its real state, and a way to request any channel or add a
// custom one. Requests become ordinary tasks, so nothing pretends to be connected.
import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { CheckCircle2, ChevronDown, Clock, FlaskConical, Plus, PlugZap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useOrg } from "@/lib/org-context";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/messages";
import { can } from "@/lib/permissions";
import {
  CHANNELS,
  CHANNEL_GROUPS,
  CUSTOM_KINDS,
  channelState,
  requestLabel,
  type Channel,
  type ChannelState,
  type CustomKind,
} from "@/lib/integrations/channels";
import { Field } from "@/components/app/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { readFactPages } from "@/lib/facts-read";
import { IntegrationReadState } from "@/components/integrations/integration-read-state";

const STATE_ICON = { connected: CheckCircle2, test: FlaskConical, requested: Clock, open: PlugZap };
const STATE_TONE: Record<ChannelState, string> = {
  connected: "bg-success/15 text-success",
  test: "bg-warning/15 text-warning",
  requested: "bg-primary/10 text-primary",
  open: "bg-muted text-muted-foreground",
};

export function ChannelHub({
  connected,
  connectionsLoading,
  connectionsError,
  onRetryConnections,
  onTech,
}: {
  connected: ReadonlySet<string>;
  connectionsLoading: boolean;
  connectionsError: boolean;
  onRetryConnections: () => void;
  /** Opens the folded technical section before the page jumps to it. */
  onTech?: () => void;
}) {
  const o = useOrg();
  const { t } = useI18n();
  const qc = useQueryClient();
  const orgId = o.org?.id;
  const wsId = o.workspace?.id;
  const manage = can(o.workspaceRole, "integrations.manage");
  const [requesting, setRequesting] = useState<string | null>(null);
  const key = ["integration-requests", orgId, wsId];
  const requests = useQuery({
    queryKey: key,
    enabled: !!orgId && !!wsId,
    queryFn: async () => {
      const result = await readFactPages((cursor, size) => {
        let page = supabase
          .from("tasks")
          .select("id,title,labels,status")
          .eq("org_id", orgId!)
          .eq("workspace_id", wsId!)
          .contains("labels", ["integration"])
          .order("id")
          .limit(size);
        if (cursor) page = page.gt("id", cursor);
        return page;
      });
      if (!result.complete) throw new Error("Integration request read is incomplete.");
      return result.rows;
    },
  });
  const requested = new Set(
    (requests.data ?? []).flatMap((r) =>
      (r.labels ?? []).filter((l) => l.startsWith("integration:")).map((l) => l.slice(12)),
    ),
  );
  const custom = (requests.data ?? []).filter((r) => (r.labels ?? []).includes("custom"));

  const createTask = async (title: string, description: string, labels: string[]) => {
    if (!orgId || !wsId) return false;
    try {
      const r = await supabase.from("tasks").insert({
        org_id: orgId,
        workspace_id: wsId,
        title: title.slice(0, 200),
        description,
        priority: "medium",
        labels,
        owner_id: o.userId,
        created_by: o.userId,
      });
      if (r.error) return false;
      await qc.invalidateQueries({ queryKey: key });
      qc.invalidateQueries({ queryKey: ["execution"] });
      return true;
    } catch {
      return false;
    }
  };
  const request = async (ch: Channel) => {
    if (requesting) return;
    setRequesting(ch.key);
    try {
      const ok = await createTask(t("kh.taskTitle", { name: ch.name }), t("kh.taskBody"), [
        "integration",
        requestLabel(ch.key),
      ]);
      if (ok) toast.success(t("kh.requested"));
      else toast.error(t("kh.requestFailed"));
    } finally {
      setRequesting(null);
    }
  };

  const unavailable =
    connectionsLoading || connectionsError || requests.isLoading || requests.isError;
  return (
    <section className="mb-10 space-y-8" aria-labelledby="kh-title">
      <div>
        <h2 id="kh-title" className="sr-only">
          {t("kh.title")}
        </h2>
        <p className="max-w-2xl text-xs text-muted-foreground">{t("kh.honest")}</p>
      </div>
      {unavailable && (
        <IntegrationReadState
          loading={connectionsLoading || requests.isLoading}
          error={connectionsError || requests.isError}
          message={connectionsError ? "pages.int.connectionsFailed" : "kh.requestsFailed"}
          onRetry={() => {
            if (connectionsError) onRetryConnections();
            if (requests.isError) void requests.refetch();
          }}
        />
      )}
      {!unavailable &&
        CHANNEL_GROUPS.map((g, groupIndex) => (
          <details
            key={g}
            open={groupIndex === 0 || undefined}
            className="group rounded-xl border border-border bg-card/40 open:bg-transparent"
          >
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
              <span>{t(`kh.g.${g}` as MessageKey)}</span>
              <span className="flex items-center gap-2 text-xs font-normal text-muted-foreground">
                {t("gx.int.count", { n: CHANNELS.filter((c) => c.group === g).length })}
                <ChevronDown
                  className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                  aria-hidden
                />
              </span>
            </summary>
            <ul className="grid gap-3 px-4 pb-4 sm:grid-cols-2 xl:grid-cols-3">
              {CHANNELS.filter((c) => c.group === g).map((ch) => {
                const state = channelState(ch, connected, requested);
                const Icon = STATE_ICON[state];
                return (
                  <li
                    key={ch.key}
                    className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
                  >
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                      <p className="min-w-0 text-sm font-semibold">{ch.name}</p>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-2xs font-medium",
                          STATE_TONE[state],
                        )}
                      >
                        <Icon className="h-3 w-3" aria-hidden />
                        {ch.readOnly && state !== "connected"
                          ? t("kh.s.real")
                          : t(`kh.s.${state}` as MessageKey)}
                      </span>
                    </div>
                    <p className="text-2xs text-muted-foreground">
                      {ch.uses.map((u) => t(`kh.u.${u}` as MessageKey)).join(" · ")}
                    </p>
                    <div className="mt-auto">
                      {state === "open" &&
                        (manage ? (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={!!requesting}
                            onClick={() => request(ch)}
                          >
                            {requesting === ch.key ? t("account.saving") : t("kh.request")}
                          </Button>
                        ) : (
                          <p className="text-2xs text-muted-foreground">{t("kh.noRights")}</p>
                        ))}
                      {ch.readOnly && state !== "connected" && (
                        <Button size="sm" className="mb-2 mr-2" asChild>
                          <a href="#integration-real">{t("kh.connectReal")}</a>
                        </Button>
                      )}
                      {state === "test" && (
                        <Button size="sm" variant="outline" asChild>
                          <a href="#integration-tech" onClick={onTech}>
                            {t("kh.tryTest")}
                          </a>
                        </Button>
                      )}
                      {state === "connected" && (
                        <Button size="sm" variant="ghost" asChild>
                          <a href="#integration-tech" onClick={onTech}>
                            {t("kh.connect")}
                          </a>
                        </Button>
                      )}
                      {state === "requested" && (
                        <Button size="sm" variant="ghost" asChild>
                          <Link to="/app/tasks">{t("kh.requested")}</Link>
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      {!unavailable && (
        <CustomConnection
          canAdd={manage}
          items={custom}
          onSave={(name, site, kind, goal) =>
            createTask(
              t("kh.taskTitle", { name }),
              [
                t("kh.taskBody"),
                `${t("kh.custom.kind")} ${t(`kh.custom.k.${kind}` as MessageKey)}`,
                site ? `${t("kh.custom.site")}: ${site}` : "",
                `${t("kh.custom.goal")} ${goal}`,
              ]
                .filter(Boolean)
                .join("\n"),
              ["integration", "custom", `kind:${kind}`],
            )
          }
        />
      )}
    </section>
  );
}

function CustomConnection({
  canAdd,
  items,
  onSave,
}: {
  canAdd: boolean;
  items: { id: string; title: string }[];
  onSave: (name: string, site: string, kind: CustomKind, goal: string) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [site, setSite] = useState("");
  const [kind, setKind] = useState<CustomKind>("other");
  const [goal, setGoal] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !goal.trim() || busy) return;
    setBusy(true);
    const ok = await onSave(name.trim(), site.trim(), kind, goal.trim());
    setBusy(false);
    if (!ok) return void toast.error(t("kh.requestFailed"));
    toast.success(t("kh.custom.saved"));
    setOpen(false);
    setName("");
    setSite("");
    setGoal("");
    setKind("other");
  };
  return (
    <div className="rounded-xl border border-dashed border-border bg-card/60 p-5">
      <h3 className="text-sm font-semibold">{t("kh.custom.title")}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{t("kh.custom.intro")}</p>
      {items.length > 0 && (
        <div className="mt-3">
          <p className="text-2xs font-medium text-muted-foreground">{t("kh.custom.list")}</p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {items.map((i) => (
              <li key={i.id} className="rounded-full bg-muted px-3 py-1 text-2xs">
                {i.title}
              </li>
            ))}
          </ul>
        </div>
      )}
      {!canAdd ? (
        <p className="mt-3 text-2xs text-muted-foreground">{t("kh.noRights")}</p>
      ) : !open ? (
        <Button className="mt-4" size="sm" onClick={() => setOpen(true)}>
          <Plus /> {t("kh.custom.add")}
        </Button>
      ) : (
        <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label={t("kh.custom.name")}>
            <Input
              value={name}
              maxLength={80}
              required
              placeholder={t("kh.custom.namePh")}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field label={t("kh.custom.site")}>
            <Input
              value={site}
              maxLength={300}
              inputMode="url"
              onChange={(e) => setSite(e.target.value)}
            />
          </Field>
          <Field label={t("kh.custom.kind")} className="sm:col-span-2">
            <select
              className="min-h-10 rounded-md border border-border bg-card px-3 text-sm"
              value={kind}
              onChange={(e) => setKind(e.target.value as CustomKind)}
            >
              {CUSTOM_KINDS.map((k) => (
                <option key={k} value={k}>
                  {t(`kh.custom.k.${k}` as MessageKey)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("kh.custom.goal")} className="sm:col-span-2">
            <Textarea
              value={goal}
              maxLength={1000}
              required
              placeholder={t("kh.custom.goalPh")}
              onChange={(e) => setGoal(e.target.value)}
            />
          </Field>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" size="sm" disabled={busy}>
              {t("kh.custom.save")}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
              {t("kh.custom.cancel")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
