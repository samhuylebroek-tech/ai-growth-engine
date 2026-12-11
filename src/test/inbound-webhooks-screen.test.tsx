import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
const db = vi.hoisted(() => ({ failed: false, deliveryFailed: false, refetch: vi.fn() }));
vi.mock("@/lib/webhooks.functions", () => ({
  createInboundWebhook: vi.fn(),
  revokeInboundWebhook: vi.fn(),
}));
vi.mock("@tanstack/react-start", async (original) => ({
  ...(await original<typeof import("@tanstack/react-start")>()),
  useServerFn: () => vi.fn(),
}));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({ org: { id: "org" }, workspace: { id: "ws" }, workspaceRole: "viewer" }),
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
  useQuery: () => ({
    isError: db.failed,
    isLoading: false,
    refetch: db.refetch,
    data: db.failed
      ? undefined
      : {
          metrics: [],
          deliveries: [],
          deliveriesFailed: db.deliveryFailed,
          hooks: [
            {
              id: "hook",
              label: "Existing hook",
              tool: "custom",
              metric_id: "m",
              revoked_at: null,
              received_count: 0,
            },
          ],
        },
  }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { InboundWebhooks } from "@/components/integrations/inbound-webhooks";
describe("inbound webhook read status (mocked data)", () => {
  beforeEach(() => {
    db.failed = false;
    db.deliveryFailed = false;
    vi.clearAllMocks();
  });
  afterEach(cleanup);
  it("does not disguise a failed configuration read as an empty connection", () => {
    db.failed = true;
    render(<InboundWebhooks />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(db.refetch).toHaveBeenCalledOnce();
  });
  it("keeps existing hooks visible while reporting unread delivery history", () => {
    db.deliveryFailed = true;
    render(<InboundWebhooks />);
    expect(screen.getByRole("listitem")).toHaveTextContent("Existing hook");
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("No deliveries recorded yet.")).not.toBeInTheDocument();
  });
  it("shows an empty delivery history only after a successful read", () => {
    render(<InboundWebhooks />);
    expect(screen.getByText("No deliveries recorded yet.")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
