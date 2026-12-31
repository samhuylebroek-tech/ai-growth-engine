import { localDay } from "@/lib/execution";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CalendarDays, CheckSquare, Plus, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useOrg } from "@/lib/org-context";
import { useI18n } from "@/lib/i18n";
import { MESSAGES, type MessageKey } from "@/lib/i18n/messages";
import { hasRole } from "@/lib/permissions";
import {
  PLATFORMS,
  barPosition,
  buildTimeline,
  encodeTitle,
  platformChannel,
  type Platform,
  type TimelineItem,
} from "@/lib/campaign-timeline";
import { PreviewCard, type PreviewAsset } from "@/components/content/preview-gallery";
import { Field } from "@/components/app/field";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Campaign = { id: string; start_date: string | null; end_date: string | null };

/**
 * One campaign, day by day: its content pieces (posts, ads, emails) and its tasks on their planned dates.
 * Every step opens the real preview with feedback; members add steps and move dates. Planning only:
 * nothing is scheduled, posted or sent from here.
 */
export function CampaignTimeline({ campaign }: { campaign: Campaign }) {
  const o = useOrg();
  const { t, tag } = useI18n();
  const qc = useQueryClient();
  const orgId = o.org?.id ?? "";
  const wsId = o.workspace?.id ?? "";
  const canEdit = hasRole(o.workspaceRole, "member");
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const key = ["content-preview", orgId, wsId, "campaign-timeline", campaign.id];
  const q = useQuery({
    queryKey: key,
    enabled: !!orgId && !!wsId,
    queryFn: async () => {
      const [a, tk] = await Promise.all([
        supabase
          .from("content_assets")
          .select("id,title,channel,status,draft_body,campaign_id,planned_date,updated_at")
          .eq("org_id", orgId)
          .eq("workspace_id", wsId)
          .eq("campaign_id", campaign.id)
          .neq("status", "archived")
          .order("id")
          .limit(200),
        supabase
          .from("tasks")
          .select("id,title,status,due_date")
          .eq("org_id", orgId)
          .eq("workspace_id", wsId)
          .eq("campaign_id", campaign.id)
          .order("id")
          .limit(200),
      ]);
      if (a.error) throw a.error;
      if (tk.error) throw tk.error;
      return { assets: a.data ?? [], tasks: tk.data ?? [] };
    },
  });
  const date = (d: string) =>
    new Date(`${d.slice(0, 10)}T12:00:00Z`).toLocaleDateString(tag, {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  const status = (s: string) =>
    `tl.s.${s}` in MESSAGES.en ? t(`tl.s.${s}` as MessageKey) : s.replace(/_/g, " ");
  const kindLabel = (i: TimelineItem) =>
    i.kind === "task" ? t("tl.task") : t(`tl.p.${i.platform ?? "blog"}` as MessageKey);

  async function move(item: TimelineItem, next: string) {
    const r =
      item.kind === "content"
        ? await supabase
            .from("content_assets")
            .update({ planned_date: next || null })
            .eq("id", item.id)
            .eq("org_id", orgId)
            .eq("workspace_id", wsId)
            .select("id")
            .single()
        : await supabase
            .from("tasks")
            .update({ due_date: next || null })
            .eq("id", item.id)
            .eq("org_id", orgId)
            .eq("workspace_id", wsId)
            .select("id")
            .single();
    if (r.error) return void toast.error(t("tl.moveFailed"));
    toast.success(t("tl.moved"));
    void qc.invalidateQueries({ queryKey: key });
    void qc.invalidateQueries({ queryKey: ["execution"] });
  }

  if (q.isLoading)
    return (
      <p role="status" className="py-6 text-sm text-muted-foreground">
        {t("tl.loading")}
      </p>
    );
  if (q.isError || !q.data)
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3 py-6 text-sm text-destructive">
        {t("tl.error")}
        <Button variant="outline" size="sm" onClick={() => void q.refetch()}>
          {t("tl.retry")}
        </Button>
      </div>
    );
  const assets = new Map(q.data.assets.map((a) => [a.id, a]));
  const tl = buildTimeline(
    [
      ...q.data.assets.map((a) => ({
        kind: "content" as const,
        id: a.id,
        title: a.title,
        channel: a.channel,
        date: a.planned_date,
        status: a.status,
      })),
      ...q.data.tasks.map((x) => ({
        kind: "task" as const,
        id: x.id,
        title: x.title,
        date: x.due_date,
        status: x.status,
      })),
    ],
    campaign.start_date,
    campaign.end_date,
  );
  const todayIso = localDay();
  const todayDay =
    tl.firstDay !== null
      ? Math.floor(Date.parse(`${todayIso}T00:00:00Z`) / 86_400_000) - tl.firstDay + 1
      : null;

  const row = (i: TimelineItem) => {
    const asset = i.kind === "content" ? assets.get(i.id) : undefined;
    const expanded = open === i.id;
    return (
      <li key={`${i.kind}-${i.id}`} className="relative pl-8">
        <span
          aria-hidden
          className={cn(
            "absolute left-1.5 top-5 h-3 w-3 rounded-full border-2 border-background",
            i.kind === "task" ? "bg-muted-foreground" : "bg-primary",
          )}
        />
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <button
              type="button"
              className="min-w-0 text-left"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? null : i.id)}
            >
              <p className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">
                {i.date
                  ? `${i.day !== null ? `${t("tl.day", { n: i.day })} · ` : ""}${date(i.date)}`
                  : t("tl.unplanned")}
              </p>
              <p className="mt-1 break-words font-medium">{i.label}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="secondary">
                  {i.kind === "task" ? <CheckSquare className="mr-1 h-3 w-3" /> : null}
                  {kindLabel(i)}
                </Badge>
                <Badge variant={i.status === "in_review" ? "default" : "outline"}>
                  {status(i.status)}
                </Badge>
              </div>
            </button>
            <Button
              variant={expanded ? "ghost" : "outline"}
              size="sm"
              className="shrink-0"
              onClick={() => setOpen(expanded ? null : i.id)}
            >
              {expanded ? <X /> : null}
              {expanded ? t("tl.close") : i.kind === "task" ? t("tl.openTask") : t("tl.open")}
            </Button>
          </div>
          {expanded && (
            <div className="mt-4 space-y-4 border-t border-border pt-4">
              {canEdit && (
                <Field label={t("tl.pickDate")} className="max-w-xs">
                  <Input
                    type="date"
                    defaultValue={i.date?.slice(0, 10) ?? ""}
                    onChange={(e) => void move(i, e.target.value)}
                  />
                </Field>
              )}
              {asset ? (
                <div className="max-w-md">
                  <PreviewCard
                    asset={asset as PreviewAsset}
                    orgId={orgId}
                    wsId={wsId}
                    userId={o.userId}
                    businessName={o.workspace?.name ?? ""}
                    canEdit={canEdit}
                    onOpen={() => undefined}
                  />
                  <Button variant="link" size="sm" className="mt-2 px-0" asChild>
                    <Link to="/app/content" search={{ asset: i.id }}>
                      {t("tl.studio")}
                    </Link>
                  </Button>
                </div>
              ) : i.kind === "task" ? (
                <Button variant="outline" size="sm" asChild>
                  <Link to="/app/tasks" search={{ item: i.id }}>
                    {t("tl.openTask")}
                  </Link>
                </Button>
              ) : null}
            </div>
          )}
        </div>
      </li>
    );
  };

  return (
    <section className="space-y-5" aria-label={t("tl.title")}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold">{t("tl.title")}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{t("tl.intro")}</p>
        </div>
        {canEdit && !adding && (
          <Button size="sm" className="shrink-0" onClick={() => setAdding(true)}>
            <Plus />
            {t("tl.add")}
          </Button>
        )}
      </div>
      {!canEdit && <p className="text-xs text-muted-foreground">{t("tl.readOnly")}</p>}
      {adding && (
        <AddStep
          campaignId={campaign.id}
          defaultDate={campaign.start_date ?? todayIso}
          onDone={() => {
            setAdding(false);
            void qc.invalidateQueries({ queryKey: key });
          }}
        />
      )}
      {tl.length > 0 && campaign.start_date && campaign.end_date ? (
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="h-4 w-4" />
            {t("tl.period", {
              from: date(campaign.start_date),
              to: date(campaign.end_date),
              n: tl.length,
            })}
          </p>
          <div className="relative mt-5 h-8">
            <div className="absolute inset-x-0 top-3.5 h-1 rounded-full bg-muted" />
            {todayDay !== null && todayDay >= 1 && todayDay <= tl.length && (
              <div
                className="absolute top-0 h-8 w-px bg-accent"
                style={{ left: `${barPosition(todayDay, tl.length)}%` }}
                title={t("tl.today")}
              />
            )}
            {tl.planned.map((i) => (
              <button
                key={`dot-${i.kind}-${i.id}`}
                type="button"
                aria-label={`${kindLabel(i)}: ${i.label}`}
                title={`${i.day !== null ? t("tl.day", { n: i.day }) : ""} · ${i.label}`}
                onClick={() => setOpen(i.id)}
                className={cn(
                  "absolute top-2 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-card",
                  i.kind === "task" ? "bg-muted-foreground" : "bg-primary",
                )}
                style={{ left: `${barPosition(i.day, tl.length)}%` }}
              />
            ))}
          </div>
          <div className="mt-1 flex justify-between text-2xs text-muted-foreground">
            <span>{t("tl.day", { n: 1 })}</span>
            <span>{t("tl.day", { n: tl.length })}</span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">{t("tl.noPeriod")}</p>
      )}
      {tl.planned.length === 0 && tl.unplanned.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          {t("tl.empty")}
        </p>
      ) : (
        <ol className="relative space-y-3 before:absolute before:bottom-2 before:left-3 before:top-2 before:w-px before:bg-border">
          {tl.planned.map(row)}
        </ol>
      )}
      {tl.unplanned.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold">{t("tl.unplanned")}</h4>
          <ol className="relative space-y-3">{tl.unplanned.map(row)}</ol>
        </div>
      )}
    </section>
  );
}

function AddStep({
  campaignId,
  defaultDate,
  onDone,
}: {
  campaignId: string;
  defaultDate: string;
  onDone: () => void;
}) {
  const o = useOrg();
  const { t } = useI18n();
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [day, setDay] = useState(defaultDate.slice(0, 10));
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  async function save() {
    if (!o.org || !o.workspace || !title.trim()) return;
    setBusy(true);
    const r = await supabase
      .from("content_assets")
      .insert({
        org_id: o.org.id,
        workspace_id: o.workspace.id,
        campaign_id: campaignId,
        title: encodeTitle(platform, title),
        channel: platformChannel(platform),
        draft_body: body,
        planned_date: day || null,
      })
      .select("id")
      .single();
    setBusy(false);
    if (r.error) return void toast.error(t("tl.failed"));
    toast.success(t("tl.added"));
    onDone();
  }
  return (
    <form
      className="space-y-4 rounded-xl border border-primary/30 bg-card p-4"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <h4 className="text-sm font-semibold">{t("tl.addTitle")}</h4>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("tl.platform")}>
          <select
            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform)}
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {t(`tl.p.${p}` as MessageKey)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("tl.date")}>
          <Input type="date" value={day} onChange={(e) => setDay(e.target.value)} />
        </Field>
      </div>
      <Field label={t("tl.stepTitle")}>
        <Input
          required
          maxLength={180}
          value={title}
          placeholder={t("tl.stepTitlePh")}
          onChange={(e) => setTitle(e.target.value)}
        />
      </Field>
      <Field label={t("tl.body")} hint={t("tl.bodyHint")}>
        <Textarea
          rows={4}
          maxLength={5000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={busy || !title.trim()}>
          {t("tl.save")}
        </Button>
        <Button type="button" variant="ghost" onClick={onDone}>
          {t("tl.cancel")}
        </Button>
      </div>
    </form>
  );
}
