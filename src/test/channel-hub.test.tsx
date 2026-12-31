import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { translate, type MessageKey } from "@/lib/i18n/messages";

const state = vi.hoisted(() => ({
  insert: vi.fn(),
  invalidate: vi.fn(),
  refetch: vi.fn(),
  retryConnections: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  request: {
    data: [] as Record<string, unknown>[],
    isLoading: false,
    isError: false,
  },
}));

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: state.invalidate }),
  useQuery: () => ({ ...state.request, refetch: state.refetch }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: React.PropsWithChildren<{ to: string }>) => <a href={to}>{children}</a>,
}));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({
    org: { id: "org-a" },
    workspace: { id: "ws-a" },
    userId: "user-a",
    workspaceRole: "admin",
  }),
}));
vi.mock("@/lib/permissions", () => ({ can: () => true }));
vi.mock("@/lib/i18n", () => ({
  useI18n: () => ({
    t: (key: MessageKey, vars?: Record<string, string | number>) => translate("en", key, vars),
  }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: state.insert }) },
}));
vi.mock("sonner", () => ({ toast: { success: state.success, error: state.error } }));

import { ChannelHub } from "@/components/integrations/channel-hub";

describe("channel status reads and requests — mocked data, not provider acceptance", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.request = { data: [], isLoading: false, isError: false };
    state.insert.mockResolvedValue({ error: null });
    state.invalidate.mockResolvedValue(undefined);
  });
  afterEach(cleanup);

  it("keeps connection states unknown and retries when the connection read failed", () => {
    render(
      <ChannelHub
        connected={new Set()}
        connectionsLoading={false}
        connectionsError
        onRetryConnections={state.retryConnections}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Connection status could not be loaded");
    expect(
      screen.queryByRole("button", { name: "Request this connection" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(state.retryConnections).toHaveBeenCalledOnce();
  });

  it("does not turn an unreadable request list into open channels", () => {
    state.request = { data: [], isLoading: false, isError: true };
    render(
      <ChannelHub
        connected={new Set()}
        connectionsLoading={false}
        connectionsError={false}
        onRetryConnections={state.retryConnections}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Connection requests could not be read");
    expect(
      screen.queryByRole("button", { name: "Request this connection" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(state.refetch).toHaveBeenCalledOnce();
  });

  it("writes a channel request only once while the first insert is pending", async () => {
    let finish!: (value: { error: null }) => void;
    state.insert.mockImplementation(
      () =>
        new Promise<{ error: null }>((resolve) => {
          finish = resolve;
        }),
    );
    render(
      <ChannelHub
        connected={new Set()}
        connectionsLoading={false}
        connectionsError={false}
        onRetryConnections={state.retryConnections}
      />,
    );
    const button = screen.getAllByRole("button", { name: "Request this connection" })[0];
    if (!button) throw new Error("Missing channel request button");
    fireEvent.click(button);
    fireEvent.click(button);
    expect(state.insert).toHaveBeenCalledOnce();
    expect(button).toBeDisabled();
    await act(async () => finish({ error: null }));
    await waitFor(() => expect(state.success).toHaveBeenCalled());
  });
});
