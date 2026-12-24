import { CHANNELS } from "@/lib/content";

export type CampaignBrief = {
  id: string;
  title: string;
  description: string;
  objective: string;
  audience: string;
  channels: string[];
};
export type BriefLabels = { objective: string; audience: string; proposal: string };

/** Operational briefing only: never a verified business fact or an approved content version. */
export function campaignContentDraft(
  campaign: CampaignBrief,
  proposalText: string | null,
  labels: BriefLabels,
) {
  const channel = CHANNELS.find((c) => campaign.channels.includes(c)) ?? "website";
  const sections = [
    campaign.description.trim(),
    campaign.objective.trim() ? `${labels.objective}: ${campaign.objective.trim()}` : "",
    campaign.audience.trim() ? `${labels.audience}: ${campaign.audience.trim()}` : "",
    proposalText?.trim() ? `${labels.proposal}:\n${proposalText.trim()}` : "",
  ];
  return {
    title: campaign.title.trim().slice(0, 200),
    channel,
    draft_body: sections.filter(Boolean).join("\n\n").slice(0, 12000),
    campaign_id: campaign.id,
    status: "draft" as const,
  };
}

export type DraftRequest = ReturnType<typeof campaignContentDraft> & {
  id: string;
  org_id: string;
  workspace_id: string;
};

/** Recover the same immutable request before inserting. No upsert may overwrite an editor's work. */
export async function persistCampaignDraft(
  request: DraftRequest,
  read: (id: string) => Promise<DraftRequest | null>,
  insert: (request: DraftRequest) => Promise<void>,
) {
  const existing = await read(request.id);
  if (!existing) await insert(request);
  const saved = existing ?? (await read(request.id));
  if (
    !saved ||
    !Object.keys(request).every(
      (key) => saved[key as keyof DraftRequest] === request[key as keyof DraftRequest],
    )
  )
    throw new Error("campaign_draft_unconfirmed");
  return saved.id;
}
