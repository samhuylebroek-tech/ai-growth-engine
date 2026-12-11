import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import type { DraftRequest } from "@/lib/campaign-content-draft";
const db = vi.hoisted(() => ({
  insert: vi.fn(),
  read: vi.fn(),
  eq: vi.fn(),
  saved: null as DraftRequest | null,
  lostResponse: false,
}));
vi.mock("@tanstack/react-query", () => ({
  useQuery: () => ({
    data: {
      title: "New service",
      channel: "ad",
      draft_body: "Objective: More enquiries",
      campaign_id: "campaign-a",
      status: "draft",
    },
    isError: false,
  }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => {
      const query = { select: () => query, eq: db.eq, maybeSingle: db.read, insert: db.insert };
      db.eq.mockReturnValue(query);
      return query;
    },
  },
}));
import { CampaignDraft } from "@/components/content/campaign-draft";
describe("campaign draft dialog (mocked storage, not staging E2E)", () => {
  beforeEach(() => {
    db.saved = null;
    db.lostResponse = false;
    db.eq.mockClear();
    db.read.mockReset().mockImplementation(async () => ({ data: db.saved, error: null }));
    db.insert.mockReset().mockImplementation(async (request: DraftRequest) => {
      db.saved = request;
      if (db.lostResponse) throw new Error("response lost");
      return { error: null };
    });
  });
  afterEach(cleanup);
  it("requires explicit creation and reads back the scoped editable draft", async () => {
    const created = vi.fn();
    render(
      <CampaignDraft
        orgId="org-a"
        wsId="ws-a"
        campaignId="campaign-a"
        onCreated={created}
        onClose={vi.fn()}
      />,
    );
    expect(db.insert).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Edited service" } });
    fireEvent.click(screen.getByRole("button", { name: "Create draft and edit" }));
    await waitFor(() => expect(created).toHaveBeenCalledTimes(1));
    expect(db.saved).toMatchObject({
      title: "Edited service",
      status: "draft",
      campaign_id: "campaign-a",
      org_id: "org-a",
      workspace_id: "ws-a",
    });
    expect(db.eq).toHaveBeenCalledWith("org_id", "org-a");
    expect(db.eq).toHaveBeenCalledWith("workspace_id", "ws-a");
    expect(db.eq).toHaveBeenCalledWith("campaign_id", "campaign-a");
  });
  it("recovers a saved draft after a lost response without inserting another", async () => {
    const created = vi.fn();
    db.lostResponse = true;
    render(
      <CampaignDraft
        orgId="org-a"
        wsId="ws-a"
        campaignId="campaign-a"
        onCreated={created}
        onClose={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Create draft and edit" }));
    const retry = await screen.findByRole("button", { name: "Retry" });
    expect(screen.getByLabelText("Title")).toBeDisabled();
    expect(created).not.toHaveBeenCalled();
    fireEvent.click(retry);
    await waitFor(() => expect(created).toHaveBeenCalledTimes(1));
    expect(db.insert).toHaveBeenCalledTimes(1);
  });
});
