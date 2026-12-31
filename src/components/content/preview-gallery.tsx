import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Heart,
  ImagePlus,
  Mail,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Paperclip,
  PenLine,
  Search,
  Send,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { draftContent } from "@/lib/ai.functions";
import { serverErrorText } from "@/lib/server-error";
import { limitAware, parseRateLimit } from "@/lib/rate-limit";
import { useI18n } from "@/lib/i18n";
import { useOrg } from "@/lib/org-context";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { feedbackObjective, previewStyle } from "@/lib/content-preview";

export type PreviewAsset = {
  id: string;
  title: string;
  channel: string;
  status: string;
  draft_body: string;
  updated_at: string;
  campaign_id: string | null;
};
const AI_LANGUAGE = { en: "English", nl: "Dutch", fr: "French" } as const;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

/**
 * Shows each piece of content the way people will see it (post, ad, search result, email),
 * with direct feedback to the assistant and the owner's own photos and files next to it.
 * Feedback rewrites only the working draft; nothing is published or approved here.
 */
export function PreviewGallery({
  orgId,
  wsId,
  userId,
  canEdit,
  onOpen,
}: {
  orgId: string;
  wsId: string;
  userId: string | null;
  canEdit: boolean;
  onOpen: (id: string) => void;
}) {
  const { t } = useI18n();
  const businessName = useOrg().workspace?.name ?? "";
  const q = useQuery({
    queryKey: ["content-preview", orgId, wsId],
    queryFn: async () => {
      const r = await supabase
        .from("content_assets")
        .select("id,title,channel,status,draft_body,campaign_id,updated_at")
        .eq("org_id", orgId)
        .eq("workspace_id", wsId)
        .order("updated_at", { ascending: false })
        .limit(24);
      if (r.error) throw r.error;
      return r.data as PreviewAsset[];
    },
  });
  if (q.isLoading) return <p className="text-sm text-muted-foreground">{t("ux.pv.loading")}</p>;
  if (q.error) return <p className="text-sm text-destructive">{t("ux.pv.error")}</p>;
  const rows = q.data ?? [];
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{t("ux.pv.intro")}</p>
      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          {t("ux.pv.empty")}
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((a) => (
            <PreviewCard
              key={a.id}
              asset={a}
              orgId={orgId}
              wsId={wsId}
              userId={userId}
              businessName={businessName}
              canEdit={canEdit}
              onOpen={() => onOpen(a.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function PreviewCard({
  asset,
  orgId,
  wsId,
  userId,
  businessName,
  canEdit,
  onOpen,
}: {
  asset: PreviewAsset;
  orgId: string;
  wsId: string;
  userId: string | null;
  businessName: string;
  canEdit: boolean;
  onOpen: () => void;
}) {
  const { t, locale } = useI18n();
  const qc = useQueryClient();
  const run = useServerFn(draftContent);
  const style = previewStyle(asset.channel);
  const [mode, setMode] = useState<"idle" | "feedback">("idle");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const suggestionRevision = useRef(asset.updated_at);
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID());
  const file = useRef<HTMLInputElement>(null);

  const files = useQuery({
    queryKey: ["content-preview-files", wsId, asset.campaign_id],
    enabled: !!asset.campaign_id,
    queryFn: async () => {
      const r = await supabase
        .from("execution_notes")
        .select("id,title,storage_path,kind,body,created_at")
        .eq("org_id", orgId)
        .eq("workspace_id", wsId)
        .eq("entity_type", "campaigns")
        .eq("entity_id", asset.campaign_id!)
        .in("kind", ["asset", "comment"])
        .order("created_at", { ascending: false })
        .limit(20);
      if (r.error) throw r.error;
      const rows = r.data ?? [];
      const images = rows.filter(
        (n) =>
          n.kind === "asset" && n.storage_path && /\.(jpe?g|png|webp|gif)$/i.test(n.storage_path),
      );
      // No shareable link: the file is fetched as the viewer, so storage access is checked on every request
      // and revoked access or a removed file stops working immediately (phase-6 photo hardening).
      const first = images[0]?.storage_path;
      const blob = first ? await supabase.storage.from("execution-files").download(first) : null;
      return {
        image: blob?.data ? URL.createObjectURL(blob.data) : null,
        attachments: rows.filter((n) => n.kind === "asset").length,
        comments: rows.filter((n) => n.kind === "comment").slice(0, 3),
      };
    },
  });
  const refreshFiles = () =>
    qc.invalidateQueries({ queryKey: ["content-preview-files", wsId, asset.campaign_id] });

  async function sendFeedback(text: string) {
    const clean = text.trim();
    if (clean.length < 3) return void toast.error(t("ux.pv.fbShort"));
    setBusy(true);
    try {
      if (asset.campaign_id && userId) {
        await supabase.from("execution_notes").insert({
          org_id: orgId,
          workspace_id: wsId,
          entity_type: "campaigns",
          entity_id: asset.campaign_id,
          kind: "comment",
          title: t("ux.pv.fbNoteTitle", { n: asset.title }).slice(0, 200),
          body: clean.slice(0, 2000),
          created_by: userId,
        });
        void refreshFiles();
      }
      suggestionRevision.current = asset.updated_at;
      const r = await run({
        data: {
          orgId,
          workspaceId: wsId,
          assetId: asset.id,
          requestKey,
          brief: {
            contentType: style.contentType,
            audience: "",
            language: AI_LANGUAGE[locale],
            objective: feedbackObjective(clean, asset.draft_body),
            keywords: "",
            tone: "",
            length: "short",
            cta: "",
          },
        },
      });
      setRequestKey(crypto.randomUUID());
      if (!r.ok) return void toast.error(serverErrorText(r.error));
      setSuggestion(r.data.draft);
      qc.invalidateQueries({ queryKey: ["credits"] });
    } catch {
      toast.error(t("ux.pv.fbFailed"));
    } finally {
      setBusy(false);
    }
  }

  async function useSuggestion() {
    if (!suggestion || busy || !canEdit) return;
    setBusy(true);
    try {
      const r = await supabase
        .from("content_assets")
        .update({ draft_body: suggestion })
        .eq("id", asset.id)
        .eq("org_id", orgId)
        .eq("workspace_id", wsId)
        .eq("updated_at", suggestionRevision.current)
        .select("id")
        .maybeSingle();
      if (r.error) throw r.error;
      if (!r.data) {
        toast.error(t("ux.pv.conflict"));
        return;
      }
      setSuggestion(null);
      setMode("idle");
      setFeedback("");
      toast.success(t("ux.pv.saved"));
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["content-preview", orgId, wsId] }),
        qc.invalidateQueries({ queryKey: ["content-assets", wsId] }),
        qc.invalidateQueries({ queryKey: ["content-asset", asset.id] }),
      ]);
    } catch {
      toast.error(t("ux.pv.saveFailed"));
    } finally {
      setBusy(false);
    }
  }

  async function upload(f: File | undefined) {
    if (!f || !asset.campaign_id || !userId) return;
    if (f.size > 10 * 1024 * 1024) return void toast.error(t("ux.pv.tooBig"));
    setBusy(true);
    const path = `${orgId}/${wsId}/${asset.campaign_id}/${crypto.randomUUID()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    try {
      const u = await supabase.storage.from("execution-files").upload(path, f, { upsert: false });
      if (u.error) throw u.error;
      const n = await supabase.from("execution_notes").insert({
        org_id: orgId,
        workspace_id: wsId,
        entity_type: "campaigns",
        entity_id: asset.campaign_id,
        kind: "asset",
        title: f.name.slice(0, 200),
        storage_path: path,
        created_by: userId,
      });
      if (n.error) {
        await supabase.storage.from("execution-files").remove([path]);
        throw n.error;
      }
      toast.success(t("ux.pv.uploaded"));
      void refreshFiles();
    } catch (e) {
      const m = (e as { message?: string } | null)?.message ?? "";
      toast.error(parseRateLimit(m) ? limitAware(m, t as never) : t("ux.pv.uploadFailed"));
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  }

  const body = (suggestion ?? asset.draft_body).trim();
  const image = files.data?.image ?? null;
  useEffect(() => (image ? () => URL.revokeObjectURL(image) : undefined), [image]);
  const initial = (businessName.trim()[0] ?? "?").toUpperCase();
  const statusKey =
    asset.status === "published"
      ? "ux.pv.st.live"
      : asset.status === "approved"
        ? "ux.pv.st.ready"
        : "ux.pv.st.draft";

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b px-4 py-2.5">
        <p className="flex min-w-0 items-center gap-2 text-xs font-medium text-muted-foreground">
          <ChannelIcon kind={style.kind} />
          <span className="truncate">{t(`ux.pv.ch.${style.kind}` as never)}</span>
        </p>
        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium">
          {t(statusKey as never)}
        </span>
      </header>

      <div className="flex-1 bg-muted/30 p-4" data-testid="content-preview">
        {style.kind === "search" ? (
          <div className="rounded-lg bg-background p-3 text-sm">
            <p className="text-[11px] text-muted-foreground">
              <strong className="text-foreground">{t("ux.pv.sponsored")}</strong> · {businessName}
            </p>
            <p className="mt-1 font-medium text-[#1a0dab] dark:text-sky-300">{asset.title}</p>
            <p className="mt-1 line-clamp-3 text-xs text-muted-foreground">
              {body || t("ux.pv.noText")}
            </p>
          </div>
        ) : style.kind === "email" ? (
          <div className="rounded-lg bg-background p-3 text-sm">
            <p className="text-[11px] text-muted-foreground">
              {t("ux.pv.from")}: {businessName}
            </p>
            <p className="mt-1 font-semibold">{asset.title}</p>
            {image && (
              <img src={image} alt="" className="mt-2 aspect-video w-full rounded object-cover" />
            )}
            <p className="mt-2 line-clamp-5 whitespace-pre-line text-xs text-foreground/80">
              {body || t("ux.pv.noText")}
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg bg-background text-sm">
            <div className="flex items-center gap-2 p-2.5">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                {initial}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{businessName}</p>
                {style.kind === "ad" && (
                  <p className="text-[10px] text-muted-foreground">{t("ux.pv.sponsored")}</p>
                )}
              </div>
            </div>
            {image ? (
              <img src={image} alt="" className="aspect-square w-full object-cover" />
            ) : (
              <div className="grid aspect-square w-full place-items-center bg-muted px-6 text-center text-xs text-muted-foreground">
                <span>
                  <ImagePlus className="mx-auto mb-2 h-6 w-6" />
                  {asset.campaign_id ? t("ux.pv.addPhotoHint") : t("ux.pv.noPhoto")}
                </span>
              </div>
            )}
            <div className="flex gap-3 px-2.5 pt-2 text-muted-foreground">
              <Heart className="h-4 w-4" />
              <MessageCircle className="h-4 w-4" />
              <Send className="h-4 w-4" />
            </div>
            <p className="line-clamp-4 whitespace-pre-line px-2.5 pb-3 pt-1.5 text-xs">
              <strong>{businessName}</strong> {body || t("ux.pv.noText")}
            </p>
            {style.kind === "ad" && (
              <div className="border-t bg-muted/50 px-2.5 py-2 text-xs font-semibold">
                {t("ux.pv.learnMore")}
              </div>
            )}
          </div>
        )}
        {suggestion && (
          <p className="mt-2 rounded-md bg-primary/10 px-2 py-1 text-[11px] text-primary">
            {t("ux.pv.isSuggestion")}
          </p>
        )}
      </div>

      <div className="space-y-3 p-4">
        <p className="truncate text-sm font-semibold">{asset.title}</p>
        {files.data && (files.data.attachments > 0 || files.data.comments.length > 0) && (
          <p className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Paperclip className="h-3 w-3" />
              {t("ux.pv.files", { n: files.data.attachments })}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {t("ux.pv.comments", { n: files.data.comments.length })}
            </span>
          </p>
        )}

        {suggestion ? (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={busy || !canEdit} onClick={useSuggestion}>
              {t("ux.pv.use")}
            </Button>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => setSuggestion(null)}>
              {t("ux.pv.keep")}
            </Button>
          </div>
        ) : mode === "feedback" ? (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {(["shorter", "warmer", "action", "local"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  disabled={busy}
                  onClick={() => void sendFeedback(t(`ux.pv.quick.${k}` as never))}
                  className="rounded-full border px-2.5 py-1 text-xs hover:bg-muted disabled:opacity-50"
                >
                  {t(`ux.pv.quick.${k}` as never)}
                </button>
              ))}
            </div>
            <label className="block text-xs font-medium" htmlFor={`fb-${asset.id}`}>
              {t("ux.pv.fbLabel")}
            </label>
            <Textarea
              id={`fb-${asset.id}`}
              rows={3}
              maxLength={600}
              disabled={busy}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder={t("ux.pv.fbPlaceholder")}
            />
            <div className="flex flex-wrap gap-2">
              <Button size="sm" disabled={busy} onClick={() => void sendFeedback(feedback)}>
                <Sparkles />
                {busy ? t("ux.pv.working") : t("ux.pv.fbSend")}
              </Button>
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => setMode("idle")}>
                {t("ux.pv.cancel")}
              </Button>
            </div>
            {busy && (
              <p role="status" aria-live="polite" className="text-xs text-muted-foreground">
                {t("ux.pv.working")}
              </p>
            )}
            <p className="text-[11px] text-muted-foreground">{t("ux.pv.fbCost")}</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {canEdit && (
              <Button size="sm" variant="outline" onClick={() => setMode("feedback")}>
                <MessageSquare />
                {t("ux.pv.feedback")}
              </Button>
            )}
            {canEdit && asset.campaign_id && (
              <>
                <input
                  ref={file}
                  type="file"
                  className="sr-only"
                  aria-label={t("ux.pv.upload")}
                  accept={[...IMAGE_TYPES, "application/pdf", "video/mp4"].join(",")}
                  onChange={(e) => void upload(e.target.files?.[0])}
                />
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => file.current?.click()}
                >
                  <ImagePlus />
                  {t("ux.pv.upload")}
                </Button>
              </>
            )}
            <Button size="sm" variant="ghost" onClick={onOpen}>
              <PenLine />
              {t("ux.pv.edit")}
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}

function ChannelIcon({ kind }: { kind: string }) {
  const cls = "h-3.5 w-3.5 shrink-0";
  if (kind === "email") return <Mail className={cls} />;
  if (kind === "search") return <Search className={cls} />;
  if (kind === "ad") return <Megaphone className={cls} />;
  return <Heart className={cls} />;
}
