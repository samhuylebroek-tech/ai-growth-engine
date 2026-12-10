import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { translate, type MessageKey } from "@/lib/i18n/messages";

const state = vi.hoisted(() => ({
  ask: vi.fn(),
  deep: vi.fn(),
  invalidate: vi.fn(),
  refetch: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  convs: {
    data: [] as { id: string; title: string; created_at: string }[] | undefined,
    isLoading: false,
    isError: false,
  },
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
  useQueryClient: () => ({ invalidateQueries: state.invalidate }),
  useQuery: (options: { queryKey: unknown[] }) => {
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
    workspace: { id: "ws-a", name: "Test business" },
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
  it("starts a genuinely fresh conversation without inherited references or paid deep mode", async () => {
    render(<GrowthOfficer />);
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
