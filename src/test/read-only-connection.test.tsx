import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { translate, type MessageKey } from "@/lib/i18n/messages";

const mocks = vi.hoisted(() => ({
  sync: vi.fn(),
  disconnect: vi.fn(),
  connect: vi.fn(),
  google: vi.fn(),
  complete: vi.fn(),
  pending: vi.fn(),
  select: vi.fn(),
  cancel: vi.fn(),
  rpc: vi.fn(),
  invalidate: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
  warning: vi.fn(),
}));
vi.mock("@/lib/integrations.functions", () => ({
  connectTokenIntegration: "connect",
  disconnectIntegration: "disconnect",
  startGoogleIntegration: "google",
  completeGoogleIntegration: "complete",
  pendingGoogleIntegration: "pending",
  selectGoogleIntegration: "select",
  cancelGoogleIntegration: "cancel",
  syncIntegration: "sync",
}));
vi.mock("@tanstack/react-start", () => ({
  useServerFn: (fn: unknown) =>
    mocks[
      String(fn) as
        "sync" | "disconnect" | "connect" | "google" | "complete" | "pending" | "select" | "cancel"
    ],
}));
vi.mock("@/lib/pending-schema", () => ({ growthDb: { rpc: mocks.rpc } }));
vi.mock("@/components/integrations/hub-data", () => ({
  hubKey: (orgId: string, workspaceId: string) => ["integration-hub", orgId, workspaceId],
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: mocks.invalidate }),
}));
vi.mock("sonner", () => ({
  toast: { success: mocks.success, error: mocks.error, info: mocks.info, warning: mocks.warning },
}));
vi.mock("@/lib/i18n", () => ({
  useI18n: () => ({
    locale: "en",
    tag: "en-GB",
    t: (key: MessageKey, vars?: Record<string, string | number>) => translate("en", key, vars),
  }),
}));

import { ReadOnlyConnection } from "@/components/integrations/read-only-connection";

function mount(over: Partial<React.ComponentProps<typeof ReadOnlyConnection>> = {}) {
  return render(
    <ReadOnlyConnection
      connector="stripe"
      name="Stripe"
      orgId="org-a"
      workspaceId="ws-a"
      connection={{
        connector_key: "stripe",
        status: "connected",
        account_label: "Test account",
        last_sync_at: null,
        last_error: null,
        last_checked_at: null,
      }}
      runs={[]}
      trackedKeys={new Set()}
      canManage
      canImport
      metricsReady
      googleReady
      {...over}
    />,
  );
}

const outcome = (status: string, existing = false) => ({
  runId: "run-a",
  existing,
  status,
  created: 0,
  corrected: 0,
  unchanged: 0,
  skipped: 0,
  untracked: [],
  mismatched: [],
  message: status === "running" ? "This import is already running." : null,
});

describe("read-only integration interactions (mocked server, not provider acceptance)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.rpc.mockResolvedValue({ data: null, error: null });
    mocks.invalidate.mockResolvedValue(undefined);
    mocks.pending.mockResolvedValue({ ok: true, data: null });
    Object.defineProperty(window.crypto, "randomUUID", {
      configurable: true,
      value: () => "00000000-0000-4000-8000-000000000001",
    });
  });
  afterEach(cleanup);

  it("tracks EUR and USD as separate metrics instead of treating any currency as tracked", async () => {
    mount({ trackedKeys: new Set(["stripe_net_revenue_eur"]) });
    expect(screen.getByText("Tracked")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Track" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Stripe currency"), { target: { value: "USD" } });
    const track = screen.getByRole("button", { name: "Track" });
    fireEvent.click(track);
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledOnce());
    expect(mocks.rpc).toHaveBeenCalledWith(
      "define_metric",
      expect.objectContaining({ _key: "stripe_net_revenue_usd", _currency: "USD" }),
    );

    fireEvent.change(screen.getByLabelText("Stripe currency"), { target: { value: "EUR" } });
    expect(screen.getByText("Tracked")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Track" })).not.toBeInTheDocument();
  });

  it("reports an already-running import without announcing completion and refreshes the shared hub", async () => {
    mocks.sync.mockResolvedValue({ ok: true, data: outcome("running", true) });
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Import now" }));
    await waitFor(() =>
      expect(mocks.info).toHaveBeenCalledWith(
        "Stripe is already importing. No second import was started.",
      ),
    );
    expect(mocks.success).not.toHaveBeenCalled();
    expect(mocks.invalidate).toHaveBeenCalledWith({
      queryKey: ["integration-hub", "org-a", "ws-a"],
    });
  });

  it("uses a warning for a partial import rather than a success message", async () => {
    mocks.sync.mockResolvedValue({ ok: true, data: outcome("partial") });
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Import now" }));
    await waitFor(() => expect(mocks.warning).toHaveBeenCalledOnce());
    expect(mocks.warning.mock.calls[0]?.[0]).toContain("only partly imported");
    expect(mocks.success).not.toHaveBeenCalled();
  });

  it("does not offer metric creation while the tracked-metric read is unavailable", () => {
    mount({ metricsReady: false });
    expect(screen.getByText("Tracking status unknown")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Track" })).not.toBeInTheDocument();
  });
});
