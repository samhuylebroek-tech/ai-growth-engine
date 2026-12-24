import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { translate, type MessageKey } from "@/lib/i18n/messages";

const state = vi.hoisted(() => ({
  ask: vi.fn(),
  deep: vi.fn(),
  invalidate: vi.fn(),
  refetch: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  navigate: vi.fn(),
  conversation: undefined as string | undefined,
  queryKeys: [] as unknown[][],
  workspaceId: "ws-a",
  convs: {
    data: [] as { id: string; title: string; created_at: string }[] | undefined,
    isLoading: false,
    isError: false,
  },
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => options,
  getRouteApi: () => ({
    useSearch: () => ({ conversation: state.conversation }),
    useNavigate: () => state.navigate,
  }),
  Link: ({ children, to, ...props }: React.PropsWithChildren<{ to: string }>) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: state.invalidate }),
  useQuery: (options: { queryKey: unknown[] }) => {
    state.queryKeys.push(options.queryKey);
    if (options.queryKey[0] === "convs") return { ...state.convs, refetch: state.refetch };
    return { data: [], isLoading: false, isError: false, refetch: state.refetch };
  },
}));
vi.mock("@tanstack/react-start", () => ({
  useServerFn: (fn: unknown) => (fn === "deep" ? state.deep : state.ask),
}));
vi.mock("@/lib/ai.functions", () => ({ askGrowthOfficer: "ask", runCoordinatedAnalysis: "deep" }));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({
    org: { id: "org-a" },
    workspace: { id: state.workspaceId, name: "Test business" },
    userId: "user-a",
    workspaceRole: "member",
  }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@/components/execution/context-picker", () => ({
  ExecutionContextPicker: ({
    value,
    onChange,
  }: {
    value: unknown[];
    onChange: (value: unknown[]) => void;
  }) => (
    <div>
      <span>Selected references: {value.length}</span>
      <button type="button" onClick={() => onChange([{ kind: "campaigns", id: "campaign-a" }])}>
        Add execution reference
      </button>
    </div>
  ),
}));
vi.mock("@/components/execution/plan-review", () => ({ PlanReview: () => null }));
vi.mock("@/components/growth/growth-journey", () => ({ GrowthJourney: () => null }));
vi.mock("@/components/app/single-ai-recovery", () => ({ SingleAIRecovery: () => null }));
vi.mock("@/components/app/deep-analysis-recovery", () => ({ DeepAnalysisRecovery: () => null }));
vi.mock("sonner", () => ({ toast: { success: state.success, error: state.error } }));
vi.mock("@/lib/i18n", () => ({
  useI18n: () => ({
    locale: "en",
    tag: "en-GB",
    t: (key: MessageKey, vars?: Record<string, string | number>) => translate("en", key, vars),
  }),
}));

import { GrowthOfficer } from "@/routes/_authenticated/app.growth-officer";

vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
Object.defineProperty(Element.prototype, "scrollIntoView", {
  configurable: true,
  value: () => {},
});

describe("Nova conversation screen (mocked data and server, not authenticated E2E)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    state.convs = { data: [], isLoading: false, isError: false };
    state.conversation = undefined;
    state.queryKeys = [];
    state.workspaceId = "ws-a";
    state.invalidate.mockResolvedValue(undefined);
    state.ask.mockResolvedValue({ ok: true, data: { conversationId: "conversation-a" } });
    Object.defineProperty(window.crypto, "randomUUID", {
      configurable: true,
      value: () => "00000000-0000-4000-8000-000000000001",
    });
  });
  afterEach(cleanup);

  it("does not send a paid question on IME confirmation or Shift+Enter", async () => {
    render(<GrowthOfficer />);
    const input = screen.getByLabelText("Question for Nova");
    fireEvent.change(input, { target: { value: "Composed question" } });
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
    fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
    expect(state.ask).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(state.ask).toHaveBeenCalledOnce());
  });
  it("restores a valid conversation URL under the active organization, workspace and user without inference", () => {
    const id = "a0000000-0000-4000-8000-000000000001";
    state.conversation = id;
    render(<GrowthOfficer />);
    expect(state.queryKeys).toContainEqual(["msgs", id, "ws-a", "org-a", "user-a"]);
    expect(state.ask).not.toHaveBeenCalled();
    expect(state.navigate).not.toHaveBeenCalled();
  });
  it("ignores invalid conversation IDs rather than broadening a read", () => {
    state.conversation = "not-an-id";
    render(<GrowthOfficer />);
    expect(state.queryKeys).toContainEqual(["msgs", null, "ws-a", "org-a", "user-a"]);
    expect(state.ask).not.toHaveBeenCalled();
  });
  it("does not open an old in-flight answer in a different business", async () => {
    let finish: ((value: unknown) => void) | undefined;
    state.ask.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const view = render(<GrowthOfficer />);
    fireEvent.change(screen.getByLabelText("Question for Nova"), {
      target: { value: "Question in the first business" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Send$/ }));
    await waitFor(() => expect(state.ask).toHaveBeenCalledOnce());
    state.workspaceId = "ws-b";
    view.rerender(<GrowthOfficer />);
    await act(async () =>
      finish?.({ ok: true, data: { conversationId: "a0000000-0000-4000-8000-000000000001" } }),
    );
    expect(state.navigate).not.toHaveBeenCalledWith(
      expect.objectContaining({ search: { conversation: "a0000000-0000-4000-8000-000000000001" } }),
    );
  });
  it("requires explicit public research consent and sends only its separate public query", async () => {
    render(<GrowthOfficer />);
    expect(screen.queryByLabelText("Public search query")).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Include public web research"));
    fireEvent.change(screen.getByLabelText("Public search query"), {
      target: { value: "Belgian fitness market" },
    });
    fireEvent.change(screen.getByLabelText("Question for Nova"), {
      target: { value: "Compare opportunities with my confirmed business knowledge" },
    });
    expect(state.ask).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /^Send$/ }));
    await waitFor(() => expect(state.ask).toHaveBeenCalledOnce());
    expect(state.ask.mock.calls[0]?.[0].data.publicResearchQuery).toBe("Belgian fitness market");
    fireEvent.change(screen.getByLabelText("Public search region"), { target: { value: "BE" } });
    fireEvent.change(screen.getByLabelText("Question for Nova"), {
      target: { value: "Compare the Belgian sources" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Send$/ }));
    await waitFor(() => expect(state.ask).toHaveBeenCalledTimes(2));
    expect(state.ask.mock.calls[1]?.[0].data).toMatchObject({
      publicResearchQuery: "Belgian fitness market",
      publicResearchCountry: "BE",
    });
    expect(state.deep).not.toHaveBeenCalled();
  });
  it("does not submit an empty public query and clears consent for a new conversation", () => {
    render(<GrowthOfficer />);
    fireEvent.click(screen.getByLabelText("Include public web research"));
    fireEvent.change(screen.getByLabelText("Question for Nova"), {
      target: { value: "Research my market" },
    });
    fireEvent.keyDown(screen.getByLabelText("Question for Nova"), { key: "Enter" });
    expect(state.ask).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "New conversation" }));
    expect(screen.getByLabelText("Include public web research")).not.toBeChecked();
    expect(screen.queryByLabelText("Public search query")).not.toBeInTheDocument();
  });
  it("starts a genuinely fresh conversation without inherited references or paid deep mode", async () => {
    render(<GrowthOfficer />);
    // Advanced choices are folded away until asked for.
    expect(screen.getByLabelText("Deep analysis")).not.toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "More options" }));
    fireEvent.click(screen.getByRole("button", { name: "Add execution reference" }));
    expect(screen.getByText("Selected references: 1")).toBeVisible();
    fireEvent.click(screen.getByLabelText("Deep analysis"));
    expect(screen.getByLabelText("Deep analysis")).toBeChecked();
    fireEvent.change(screen.getByLabelText("Question for Nova"), {
      target: { value: "Old draft" },
    });

    fireEvent.click(screen.getByRole("button", { name: "New conversation" }));
    expect(screen.getByLabelText("Question for Nova")).toHaveValue("");
    expect(screen.getByLabelText("Deep analysis")).not.toBeChecked();
    expect(screen.getByText("Selected references: 0")).toBeVisible();

    fireEvent.change(screen.getByLabelText("Question for Nova"), {
      target: { value: "Fresh question" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(state.ask).toHaveBeenCalledOnce());
    expect(state.deep).not.toHaveBeenCalled();
    expect(state.ask.mock.calls[0]?.[0]).toMatchObject({
      data: { conversationId: null, message: "Fresh question", executionContext: [] },
    });
  });

  it("shows mobile history failure and its retry instead of an empty-history illusion", () => {
    state.convs = { data: undefined, isLoading: false, isError: true };
    render(<GrowthOfficer />);
    const mobile = within(screen.getByTestId("mobile-conversation-history"));
    expect(mobile.getByRole("alert")).toHaveTextContent("History could not load");
    fireEvent.click(mobile.getByRole("button", { name: "Retry" }));
    expect(state.refetch).toHaveBeenCalledOnce();
    expect(mobile.queryByText("No conversations yet.")).not.toBeInTheDocument();
  });

  it("shares the history loading state with the mobile conversation selector", () => {
    state.convs = { data: undefined, isLoading: true, isError: false };
    render(<GrowthOfficer />);
    const mobile = within(screen.getByTestId("mobile-conversation-history"));
    expect(mobile.getByRole("status")).toHaveTextContent("Loading history");
  });
});
