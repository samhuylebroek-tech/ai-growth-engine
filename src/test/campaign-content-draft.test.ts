import { describe, expect, it, vi } from "vitest";
import {
  campaignContentDraft,
  persistCampaignDraft,
  type DraftRequest,
} from "@/lib/campaign-content-draft";

const campaign = {
  id: "campaign-a",
  title: "New service",
  description: "Internal plan",
  objective: "More enquiries",
  audience: "Nearby residents",
  channels: ["ad"],
};
const draft = campaignContentDraft(campaign, "Proposed actions", {
  objective: "Objective",
  audience: "Audience",
  proposal: "Planning only",
});
const request: DraftRequest = { ...draft, id: "request-a", org_id: "org-a", workspace_id: "ws-a" };
describe("campaign briefing to content", () => {
  it("retains campaign context without inheriting approval", () => {
    expect(draft).toMatchObject({ campaign_id: "campaign-a", status: "draft", channel: "ad" });
    expect(draft.draft_body).toContain("More enquiries");
    expect(draft.draft_body).toContain("Nearby residents");
    expect(draft.draft_body).toContain("Planning only:\nProposed actions");
  });
  it("uses a supported channel when campaign channels have provider names", () => {
    expect(
      campaignContentDraft({ ...campaign, channels: ["google_ads"] }, null, {
        objective: "O",
        audience: "A",
        proposal: "P",
      }).channel,
    ).toBe("website");
  });
  it("confirms an inserted draft only after reading it back", async () => {
    const read = vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce(request);
    const insert = vi.fn().mockResolvedValue(undefined);
    expect(await persistCampaignDraft(request, read, insert)).toBe("request-a");
    expect(insert).toHaveBeenCalledWith(request);
    expect(read).toHaveBeenCalledTimes(2);
  });
  it("recovers the same request after a lost response without another insert", async () => {
    const insert = vi.fn();
    expect(await persistCampaignDraft(request, async () => request, insert)).toBe("request-a");
    expect(insert).not.toHaveBeenCalled();
  });
  it("refuses changed or cross-scope records instead of overwriting", async () => {
    const insert = vi.fn();
    await expect(
      persistCampaignDraft(request, async () => ({ ...request, workspace_id: "other" }), insert),
    ).rejects.toThrow("unconfirmed");
    await expect(
      persistCampaignDraft(request, async () => ({ ...request, draft_body: "Newer edit" }), insert),
    ).rejects.toThrow("unconfirmed");
    expect(insert).not.toHaveBeenCalled();
  });
  it("does not report success when the insert cannot be read", async () => {
    await expect(
      persistCampaignDraft(
        request,
        async () => null,
        async () => {},
      ),
    ).rejects.toThrow("unconfirmed");
  });
});
