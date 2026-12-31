import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { translate, type MessageKey } from "@/lib/i18n/messages";

const state = vi.hoisted(() => ({
  connectionsRetry: vi.fn(),
  runsRetry: vi.fn(),
  trackedRetry: vi.fn(),
  connections: {
    data: { installed: true, rows: new Map() } as unknown,
    isLoading: false,
    isError: false,
  },
  runs: { data: [] as unknown[] | undefined, isLoading: false, isError: false },
  tracked: { data: new Set<string>() as Set<string> | undefined, isLoading: false, isError: false },
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => options,
  Link: ({ children, to, ...props }: React.PropsWithChildren<{ to: string }>) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@tanstack/react-query", () => ({
  useQuery: (options: { queryKey: unknown[] }) => {
    const key = options.queryKey[0];
    if (key === "connector-status")
      return { ...state.connections, refetch: state.connectionsRetry };
    if (key === "connector-runs") return { ...state.runs, refetch: state.runsRetry };
    if (key === "tracked-metric-keys") return { ...state.tracked, refetch: state.trackedRetry };
    return { data: { google: true }, isLoading: false, isError: false, refetch: vi.fn() };
  },
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => vi.fn() }));
vi.mock("@/lib/integrations.functions", () => ({ integrationsAvailability: "availability" }));
vi.mock("@/lib/i18n", () => ({
  useI18n: () => ({
    locale: "en",
    tag: "en-GB",
    t: (key: MessageKey, vars?: Record<string, string | number>) => translate("en", key, vars),
  }),
}));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({
    org: { id: "org-a" },
    workspace: { id: "ws-a" },
    workspaceRole: "owner",
  }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@/lib/pending-schema", () => ({
  growthDb: {},
  isNotInstalled: () => false,
  retryUnlessNotInstalled: false,
}));
vi.mock("@/components/integrations/integration-hub", () => ({ IntegrationHub: () => null }));
vi.mock("@/components/integrations/channel-hub", () => ({ ChannelHub: () => null }));
vi.mock("@/components/integrations/ad-accounts", () => ({ AdAccounts: () => null }));
vi.mock("@/components/integrations/inbound-webhooks", () => ({ InboundWebhooks: () => null }));
vi.mock("@/components/integrations/read-only-connection", () => ({
  ReadOnlyConnection: ({
    connector,
    metricsReady,
  }: {
    connector: string;
    metricsReady: boolean;
  }) => <div data-testid={`connection-${connector}`}>Metrics ready: {String(metricsReady)}</div>,
}));

import { Integrations } from "@/routes/_authenticated/app.integrations";

describe("integration screen read failures (mocked queries, not signed-in E2E)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.connections = {
      data: { installed: true, rows: new Map() },
      isLoading: false,
      isError: false,
    };
    state.runs = { data: [], isLoading: false, isError: false };
    state.tracked = { data: new Set(), isLoading: false, isError: false };
  });
  afterEach(cleanup);

  it("does not turn a failed connection read into not-configured cards", () => {
    state.connections = { data: undefined, isLoading: false, isError: true };
    render(<Integrations />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "does not mean that your sources are disconnected",
    );
    expect(screen.queryByTestId("connection-stripe")).not.toBeInTheDocument();
    expect(screen.getAllByText("Connection error").length).toBeGreaterThanOrEqual(4);
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(state.connectionsRetry).toHaveBeenCalledOnce();
  });

  it("keeps failed import history explicitly unknown and retryable", () => {
    state.runs = { data: undefined, isLoading: false, isError: true };
    render(<Integrations />);
    expect(screen.getByRole("alert")).toHaveTextContent("Earlier imports may still exist");
    // The real connections are offered up front, once; only the technical list stays folded.
    expect(screen.getAllByTestId("connection-stripe")).toHaveLength(1);
    expect(screen.getByTestId("connection-stripe")).toBeVisible();
    expect(
      screen.getByText("All connections and technical settings").closest("details"),
    ).not.toHaveAttribute("open");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(state.runsRetry).toHaveBeenCalledOnce();
  });

  it("blocks duplicate metric creation while the tracked-metric read has failed", () => {
    state.tracked = { data: undefined, isLoading: false, isError: true };
    render(<Integrations />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "New metrics cannot be added until this succeeds",
    );
    expect(screen.getAllByText("Metrics ready: false").length).toBe(4);
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(state.trackedRetry).toHaveBeenCalledOnce();
  });
});
