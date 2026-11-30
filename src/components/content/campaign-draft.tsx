import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { CHANNELS } from "@/lib/content";
import { parseProposal, PROPOSAL_TITLE } from "@/lib/campaign-proposal";
import {
  campaignContentDraft,
  persistCampaignDraft,
  type DraftRequest,
} from "@/lib/campaign-content-draft";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/app/field";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export function CampaignDraft({
  orgId,
  wsId,
  campaignId,
  onCreated,
  onClose,
}: {
  orgId: string;
  wsId: string;
  campaignId: string;
  onCreated: (id: string) => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [form, setForm] = useState<ReturnType<typeof campaignContentDraft> | null>(null);
  const [busy, setBusy] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const pending = useRef<DraftRequest | null>(null);
  const locked = useRef(false);
  const source = useQuery({
    queryKey: ["campaign-content-brief", orgId, wsId, campaignId],
    queryFn: async () => {
      const [campaign, notes] = await Promise.all([
        supabase
          .from("campaigns")
          .select("id,title,description,objective,audience,channels")
          .eq("org_id", orgId)
          .eq("workspace_id", wsId)
          .eq("id", campaignId)
          .single(),
        supabase
          .from("execution_notes")
          .select("body")
          .eq("org_id", orgId)
          .eq("workspace_id", wsId)
          .eq("entity_type", "campaigns")
          .eq("entity_id", campaignId)
          .eq("kind", "proposal")
          .eq("title", PROPOSAL_TITLE)
          .maybeSingle(),
      ]);
      if (campaign.error || notes.error || !campaign.data) throw new Error("brief_unavailable");
      const proposal = notes.data ? parseProposal(notes.data.body) : null;
      if (notes.data && !proposal) throw new Error("brief_invalid");
      return campaignContentDraft(campaign.data, proposal?.text ?? null, {
        objective: t("marketing.cs.objective"),
        audience: t("marketing.cs.audience"),
        proposal: t("marketing.bridge.proposal"),
      });
    },
  });
  const draft = form ?? source.data;
  const frozen = busy || unconfirmed;
  async function save() {
    if (!draft || !draft.title.trim() || locked.current) return;
    locked.current = true;
    setBusy(true);
    const request = pending.current ?? {
      ...draft,
      title: draft.title.trim(),
      id: crypto.randomUUID(),
      org_id: orgId,
      workspace_id: wsId,
    };
    pending.current = request;
    try {
      const id = await persistCampaignDraft(
        request,
        async (id) => {
          const result = await supabase
            .from("content_assets")
            .select("id,org_id,workspace_id,campaign_id,title,channel,draft_body,status")
            .eq("org_id", orgId)
            .eq("workspace_id", wsId)
            .eq("campaign_id", campaignId)
            .eq("id", id)
            .maybeSingle();
          if (result.error) throw result.error;
          if (!result.data) return null;
          const channel = CHANNELS.find((c) => c === result.data?.channel);
          if (!channel || result.data.status !== "draft" || result.data.campaign_id !== campaignId)
            throw new Error("draft_changed");
          return { ...result.data, channel, status: "draft", campaign_id: campaignId };
        },
        async (value) => {
          const result = await supabase.from("content_assets").insert(value);
          if (result.error) throw result.error;
        },
      );
      toast.success(t("marketing.cs.draftSaved"));
      onCreated(id);
    } catch {
      setUnconfirmed(true);
    } finally {
      setBusy(false);
      locked.current = false;
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !frozen) onClose();
      }}
    >
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto"
        onInteractOutside={(e) => {
          if (frozen) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (frozen) e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>{t("marketing.bridge.title")}</DialogTitle>
          <DialogDescription>{t("marketing.bridge.description")}</DialogDescription>
        </DialogHeader>
        {source.isError ? (
          <div role="alert" className="space-y-2">
            <p>{t("marketing.cs.loadFailed")}</p>
            <Button variant="outline" onClick={() => void source.refetch()}>
              {t("marketing.cs.retry")}
            </Button>
          </div>
        ) : !draft ? (
          <p role="status">{t("marketing.cs.loading")}</p>
        ) : (
          <div className="space-y-4">
            <Field label={t("marketing.cs.title")}>
              <Input
                value={draft.title}
                maxLength={200}
                disabled={frozen}
                onChange={(e) => setForm({ ...draft, title: e.target.value })}
              />
            </Field>
            <Field label={t("marketing.cs.channel")}>
              <select
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={draft.channel}
                disabled={frozen}
                onChange={(e) => {
                  const channel = CHANNELS.find((c) => c === e.target.value);
                  if (channel) setForm({ ...draft, channel });
                }}
              >
                {CHANNELS.map((c) => (
                  <option key={c} value={c}>
                    {t(`marketing.cs.ch.${c}`)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t("marketing.bridge.brief")} hint={t("marketing.bridge.unapproved")}>
              <Textarea
                rows={8}
                maxLength={12000}
                value={draft.draft_body}
                disabled={frozen}
                onChange={(e) => setForm({ ...draft, draft_body: e.target.value })}
              />
            </Field>
          </div>
        )}
        {unconfirmed && (
          <p role="alert" className="text-sm text-destructive">
            {t("marketing.bridge.unconfirmed")}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" disabled={frozen} onClick={onClose}>
            {t("marketing.cs.close")}
          </Button>
          <Button
            disabled={busy || !draft?.title.trim() || source.isError}
            onClick={() => void save()}
          >
            {busy
              ? t("marketing.cs.saving")
              : unconfirmed
                ? t("marketing.cs.retry")
                : t("marketing.bridge.create")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
