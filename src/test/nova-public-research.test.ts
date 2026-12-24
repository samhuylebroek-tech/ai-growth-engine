import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  search: vi.fn(),
  generate: vi.fn(),
  workspace: vi.fn(),
  context: vi.fn(),
  limit: vi.fn(),
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validator: (input: unknown) => unknown = (x) => x;
    const sb = {
      rpc: state.rpc,
      from: (table: string) => {
        const q = {
          select: () => q,
          eq: () => q,
          update: () => q,
          maybeSingle: async () => ({
            data:
              table === "subscriptions"
                ? { plan_key: "professional", status: "active" }
                : { limit_value: 1 },
            error: null,
          }),
        };
        return q;
      },
    };
    const builder = {
      middleware: () => builder,
      inputValidator: (v: typeof validator) => {
        validator = v;
        return builder;
      },
      handler:
        (
          handler: (input: {
            data: unknown;
            context: { supabase: typeof sb; userId: string };
          }) => unknown,
        ) =>
        (input: { data: unknown }) =>
          handler({ data: validator(input.data), context: { supabase: sb, userId: "user-a" } }),
    };
    return builder;
  },
}));
vi.mock("@/lib/security/context", () => ({
  requireWorkspace: state.workspace,
  workspaceContext: state.context,
  readConversation: vi.fn().mockResolvedValue({ messages: [], olderMessagesExist: false }),
  readDocument: vi.fn(),
  readStrategyAnalysis: vi.fn(),
}));
vi.mock("@/lib/security/execution-context", () => ({
  selectedExecutionContext: vi.fn().mockResolvedValue({ text: "" }),
}));
vi.mock("@/lib/public-research.server", () => ({ searchPublicWeb: state.search }));
vi.mock("@/lib/rate-limit-server", () => ({
  takeLimit: state.limit,
  dbText: (s: string) => s,
  serverT: (s: string) => s,
}));
vi.mock("@/lib/ai/provider.server", () => ({ getProvider: () => ({ generate: state.generate }) }));
import { askGrowthOfficer } from "@/lib/ai.functions";
const id = "a0000000-0000-4000-8000-000000000001";
const input = {
  orgId: id,
  workspaceId: id,
  requestKey: id,
  conversationId: null,
  executionContext: [],
  message: "Research growth opportunities",
  publicResearchQuery: "Belgian fitness market",
};
const attempt = {
  id,
  run_id: id,
  claimed: true,
  kind: "growth_officer",
  status: "running",
  input: { request: input.message, executionContext: [] },
  conversation_id: null,
  message_id: null,
  reply: null,
  credits: null,
};
describe("Nova public search through existing accounting — mocked services, not E2E", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("AI_ACCOUNTING_SECRET", "fixture-proof");
    state.workspace.mockResolvedValue({ id });
    state.context.mockResolvedValue("Confirmed business knowledge");
    state.limit.mockResolvedValue(null);
    state.search.mockResolvedValue({
      query: input.publicResearchQuery,
      searchedAt: "2026-12-11T00:00:00Z",
      sources: [
        {
          ref: "R1",
          url: "https://example.com/report",
          title: "Public report",
          excerpt: "Unverified search excerpt",
        },
      ],
    });
    state.generate.mockResolvedValue({
      text: "[hypothesis] Explore opportunity R1",
      inputTokens: 10,
      outputTokens: 10,
      model: "existing-model",
      provider: "fixture",
    });
    state.rpc.mockImplementation(async (fn: string) => ({
      error: null,
      data:
        fn === "begin_single_ai_request_verified"
          ? attempt
          : fn === "finish_growth_request_verified"
            ? { ...attempt, status: "succeeded", conversation_id: id, proposals: 0 }
            : fn === "claim_ai_dispatch_verified"
              ? id
              : fn === "reconcile_ai_receipt_verified"
                ? 1
                : true,
    }));
  });
  afterEach(() => vi.unstubAllEnvs());
  it("authorizes and claims once, quotes returned sources and saves the source register with the answer", async () => {
    const result = await askGrowthOfficer({ data: input });
    expect(result.ok).toBe(true);
    expect(state.search).toHaveBeenCalledExactlyOnceWith(input.publicResearchQuery, undefined);
    expect(state.limit).toHaveBeenCalledWith(expect.anything(), "seo", id);
    expect(state.generate.mock.calls[0]?.[0].input[0].content).toContain("public_search_excerpts");
    expect(state.generate.mock.calls[0]?.[0].input[0].content).toContain(
      "not verified business facts",
    );
    const finished = state.rpc.mock.calls.find((c) => c[0] === "finish_growth_request_verified");
    expect(finished?.[1]._reply).toContain("https://example.com/report");
    expect(
      state.rpc.mock.calls.find((c) => c[0] === "record_ai_delivery_verified")?.[1]._text,
    ).toContain("https://example.com/report");
    expect(
      state.rpc.mock.calls.findIndex((c) => c[0] === "begin_single_ai_request_verified"),
    ).toBeGreaterThan(state.rpc.mock.calls.findIndex((c) => c[0] === "has_workspace_role"));
    expect(state.generate).toHaveBeenCalledOnce();
  });
  it("recovers an already saved result without repeating search or AI", async () => {
    state.rpc.mockImplementation(async (fn: string) => ({
      error: null,
      data:
        fn === "begin_single_ai_request_verified"
          ? {
              ...attempt,
              claimed: false,
              status: "succeeded",
              conversation_id: id,
              reply: "Saved analysis and sources",
              credits: 1,
            }
          : true,
    }));
    expect((await askGrowthOfficer({ data: input })).ok).toBe(true);
    expect(state.search).not.toHaveBeenCalled();
    expect(state.generate).not.toHaveBeenCalled();
  });
  it("refuses a foreign workspace before search, accounting claim or inference", async () => {
    state.workspace.mockRejectedValue(new Error("Workspace not found"));
    expect((await askGrowthOfficer({ data: input })).ok).toBe(false);
    expect(state.search).not.toHaveBeenCalled();
    expect(state.generate).not.toHaveBeenCalled();
    expect(state.rpc.mock.calls.some((c) => c[0] === "begin_single_ai_request_verified")).toBe(
      false,
    );
  });
  it("does not search or reserve AI credits after a website-limit refusal", async () => {
    state.limit.mockResolvedValue("Limit reached");
    expect((await askGrowthOfficer({ data: input })).ok).toBe(false);
    expect(state.search).not.toHaveBeenCalled();
    expect(state.rpc.mock.calls.some((c) => c[0] === "reserve_ai_credits")).toBe(false);
  });
  it("does not silently substitute AI-only analysis when external research fails", async () => {
    state.search.mockRejectedValue(new Error("Public research failed"));
    expect((await askGrowthOfficer({ data: input })).ok).toBe(false);
    expect(state.generate).not.toHaveBeenCalled();
  });
  it("preserves normal Nova questions without any external search", async () => {
    const { publicResearchQuery: _ignored, ...normal } = input;
    expect((await askGrowthOfficer({ data: normal })).ok).toBe(true);
    expect(state.search).not.toHaveBeenCalled();
    expect(state.limit).not.toHaveBeenCalled();
  });
});
