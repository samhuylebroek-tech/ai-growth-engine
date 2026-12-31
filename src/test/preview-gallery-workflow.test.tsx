import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PreviewCard } from "@/components/content/preview-gallery";
const db = vi.hoisted(() => ({
  run: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
  receipt: vi.fn(),
  invalidate: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));
vi.mock("@/lib/ai.functions", () => ({ draftContent: vi.fn() }));
vi.mock("@tanstack/react-start", async (original) => ({
  ...(await original<typeof import("@tanstack/react-start")>()),
  useServerFn: () => db.run,
}));
vi.mock("sonner", () => ({ toast: { success: db.success, error: db.error } }));
vi.mock("@/lib/org-context", () => ({ useOrg: () => ({ workspace: { name: "Test business" } }) }));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: db.invalidate }),
  useQuery: () => ({ data: undefined }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ update: db.update }) },
}));
const asset = {
  id: "a",
  title: "Working draft",
  draft_body: "Original",
  updated_at: "revision-1",
  channel: "social",
  status: "draft",
  campaign_id: null,
};
const props = {
  asset,
  orgId: "org",
  wsId: "ws",
  userId: "user",
  businessName: "Test business",
  canEdit: true,
  onOpen: vi.fn(),
};
async function suggestion() {
  fireEvent.click(screen.getByRole("button", { name: "Give feedback" }));
  fireEvent.click(screen.getByRole("button", { name: "Make it shorter" }));
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Use this version" })).toBeEnabled(),
  );
}
describe("preview suggestion persistence (mocked transport, no AI or authenticated E2E)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.run.mockResolvedValue({ ok: true, data: { draft: "Suggested" } });
    const q = { eq: db.eq, select: () => q, maybeSingle: db.receipt };
    db.eq.mockReturnValue(q);
    db.update.mockReturnValue(q);
    db.receipt.mockResolvedValue({ data: { id: "a" }, error: null });
    db.invalidate.mockResolvedValue(undefined);
  });
  afterEach(cleanup);
  it("keeps feedback visible and blocks cancellation while a request is pending", async () => {
    let finish: ((value: unknown) => void) | undefined;
    db.run.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    render(<PreviewCard {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Give feedback" }));
    fireEvent.change(screen.getByLabelText("What would you like to change?"), {
      target: { value: "Keep my feedback" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ask for a new version" }));
    await waitFor(() => expect(db.run).toHaveBeenCalledOnce());
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(screen.getByLabelText("What would you like to change?")).toHaveValue("Keep my feedback");
    expect(screen.getByRole("status")).toHaveTextContent("Working on it");
    await act(async () => {
      finish?.({ ok: false, error: "unavailable" });
    });
    expect(screen.getByRole("button", { name: "Cancel" })).toBeEnabled();
    expect(screen.getByLabelText("What would you like to change?")).toHaveValue("Keep my feedback");
  });
  it("requires the source revision and a receipt, then refreshes all affected views", async () => {
    const view = render(<PreviewCard {...props} />);
    await suggestion();
    view.rerender(<PreviewCard {...props} asset={{ ...asset, updated_at: "revision-2" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Use this version" }));
    await waitFor(() => expect(db.success).toHaveBeenCalledTimes(1));
    expect(db.eq).toHaveBeenCalledWith("updated_at", "revision-1");
    expect(db.eq).toHaveBeenCalledWith("org_id", "org");
    expect(db.eq).toHaveBeenCalledWith("workspace_id", "ws");
    expect(db.invalidate).toHaveBeenCalledWith({ queryKey: ["content-asset", "a"] });
    expect(db.invalidate).toHaveBeenCalledWith({ queryKey: ["content-assets", "ws"] });
    expect(db.invalidate).toHaveBeenCalledWith({ queryKey: ["content-preview", "org", "ws"] });
  });
  it.each(["conflict", "transport"])(
    "preserves the suggestion and restores controls after %s",
    async (failure) => {
      if (failure === "conflict") db.receipt.mockResolvedValueOnce({ data: null, error: null });
      else db.receipt.mockRejectedValueOnce(new Error("offline"));
      render(<PreviewCard {...props} />);
      await suggestion();
      fireEvent.click(screen.getByRole("button", { name: "Use this version" }));
      await waitFor(() => expect(db.error).toHaveBeenCalledTimes(1));
      expect(screen.getByRole("button", { name: "Use this version" })).toBeEnabled();
      expect(db.success).not.toHaveBeenCalled();
      expect(db.invalidate).toHaveBeenCalledTimes(1); // credits after the mocked generation only
    },
  );
});
