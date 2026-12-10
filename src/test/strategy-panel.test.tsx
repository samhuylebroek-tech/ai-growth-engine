import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { strategySchema } from "@/lib/growth-strategy";
import { translate } from "@/lib/i18n/messages";
const db = vi.hoisted(() => ({
  body: null as unknown,
  insert: vi.fn(),
  eq: vi.fn(),
  existing: vi.fn(),
  error: vi.fn(),
  success: vi.fn(),
  run: vi.fn(),
  refetch: vi.fn(),
  rpc: vi.fn(),
  pending: [] as string[],
  failures: [] as string[],
  queries: [] as { queryKey: unknown[]; queryFn: () => Promise<unknown> }[],
}));
const goal = "11111111-1111-4111-8111-111111111111";
const raw = {
  summary: "Recovered strategy",
  channels: [],
  actions: [{ title: "First step", week: 1, effort: "low" }],
  kpis: [],
  risks: [],
  assumptions: [],
};
vi.mock("@/lib/ai.functions", () => ({ planGrowthStrategy: vi.fn() }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));
vi.mock("@tanstack/react-start", async (original) => ({
  ...(await original<typeof import("@tanstack/react-start")>()),
  useServerFn: () => db.run,
}));
vi.mock("@/components/app/single-ai-recovery", () => ({ SingleAIRecovery: () => null }));
vi.mock("@/components/growth/plan-details", () => ({ PlanDetails: () => null }));
vi.mock("@/components/bi/evidence", () => ({ QualityBadge: () => null }));
vi.mock("sonner", () => ({ toast: { error: db.error, success: db.success } }));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
  useQuery: (o: { queryKey: unknown[]; queryFn: () => Promise<unknown> }) => {
    db.queries.push(o);
    return {
      data:
        o.queryKey[0] === "paid-growth-strategies"
          ? [
              {
                request_key: "paid",
                reply: JSON.stringify(raw),
                input: { goalId: goal, horizonWeeks: 13 },
              },
            ]
          : [],
      isPending: db.pending.includes(String(o.queryKey[0])),
      isError: db.failures.includes(String(o.queryKey[0])),
      refetch: db.refetch,
    };
  },
}));
vi.mock("@/lib/pending-schema", () => ({
  isNotInstalled: () => false,
  GROWTH_PLANS_NOT_INSTALLED: "Unavailable",
  growthDb: {
    rpc: db.rpc,
    from: () => {
      const q = {
        insert: db.insert,
        select: () => q,
        eq: db.eq,
        order: () => q,
        limit: () => q,
        single: async () => ({ data: null, error: { code: "23505" } }),
        maybeSingle: db.existing,
        then: (resolve: (v: unknown) => void) => resolve({ data: [], error: null }),
      };
      db.insert.mockReturnValue(q);
      db.eq.mockReturnValue(q);
      return q;
    },
  },
}));
import { StrategyPanel } from "@/components/growth/strategy-panel";
const text = (key: Parameters<typeof translate>[1]) => translate("en", key);
describe("strategy recovery confirmation (mocked data, no AI calls)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.queries = [];
    db.pending = [];
    db.failures = [];
    db.rpc.mockResolvedValue({
      data: { plan_id: "plan-1", version: 2, status: "draft" },
      error: null,
    });
    db.existing.mockImplementation(async () => ({
      data: { id: "stored", body: db.body },
      error: null,
    }));
    db.refetch.mockResolvedValue({ data: [] });
  });
  afterEach(cleanup);
  it("keeps a differing strategy unsaved instead of falsely confirming duplicate recovery", async () => {
    db.body = strategySchema.parse({ ...raw, summary: "Different stored text" });
    render(
      <StrategyPanel
        orgId="org"
        wsId="ws"
        userId="user"
        goalId={goal}
        goalTitle="Goal"
        initialOpen
      />,
    );
    await waitFor(() =>
      expect(screen.getByRole("button", { name: text("goals.s.save") })).toBeEnabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: text("goals.s.save") }));
    await waitFor(() => expect(db.error).toHaveBeenCalledWith(text("goals.s.saveConflict")));
    expect(db.success).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: text("goals.s.createDraft") })).toBeDisabled();
    expect(screen.getByText("Recovered strategy")).toBeInTheDocument();
    expect(db.run).not.toHaveBeenCalled();
  });
  it("recovers an identical saved body and scopes paid reads to the goal before limiting", async () => {
    db.body = strategySchema.parse(raw);
    render(
      <StrategyPanel
        orgId="org"
        wsId="ws"
        userId="user"
        goalId={goal}
        goalTitle="Goal"
        initialOpen
      />,
    );
    await waitFor(() =>
      expect(screen.getByRole("button", { name: text("goals.s.save") })).toBeEnabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: text("goals.s.save") }));
    await waitFor(() => expect(db.success).toHaveBeenCalledWith(text("goals.s.saved")));
    const query = db.queries.find((o) => o.queryKey[0] === "paid-growth-strategies");
    if (!query) throw new Error("Missing paid strategy query");
    await query.queryFn();
    expect(db.eq).toHaveBeenCalledWith("input->>goalId", goal);
    expect(db.run).not.toHaveBeenCalled();

    const create = screen.getByRole("button", { name: text("goals.s.createDraft") });
    await waitFor(() => expect(create).toBeEnabled());
    fireEvent.click(create);
    fireEvent.click(create);
    await waitFor(() =>
      expect(screen.getByRole("link", { name: text("goals.s.reviewDraft") })).toHaveAttribute(
        "href",
        "/app/goals",
      ),
    );
    expect(db.rpc).toHaveBeenCalledTimes(1);
  });

  it("pauses a new paid strategy until existing saved work is recovered", async () => {
    db.pending = ["growth-strategies"];
    render(
      <StrategyPanel
        orgId="org"
        wsId="ws"
        userId="user"
        goalId={goal}
        goalTitle="Goal"
        initialOpen
      />,
    );
    expect(screen.getByRole("button", { name: text("mp.generate") })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent(text("goals.s.recovering"));
    expect(db.run).not.toHaveBeenCalled();
  });

  it.each([
    [90, 13],
    [180, 26],
  ])("sends only the selected source ID for an explicit %i-day strategy", async (days, weeks) => {
    const source = "22222222-2222-4222-8222-222222222222";
    db.run.mockResolvedValue({ ok: false, error: "Safe test refusal" });
    render(
      <StrategyPanel
        orgId="org"
        wsId="ws"
        userId="user"
        goalId={goal}
        goalTitle="Goal"
        analysisMessageId={source}
        initialOpen
      />,
    );
    expect(db.run).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole("combobox", { name: text("goals.s.horizon") }), {
      target: { value: String(weeks) },
    });
    fireEvent.click(screen.getByRole("button", { name: text("mp.generate") }));
    await waitFor(() => expect(db.run).toHaveBeenCalledTimes(1));
    expect(db.run.mock.calls[0]?.[0]).toMatchObject({
      data: {
        orgId: "org",
        workspaceId: "ws",
        goalId: goal,
        analysisMessageId: source,
        horizonDays: days,
        horizonWeeks: weeks,
      },
    });
    expect(db.run.mock.calls[0]?.[0].data).not.toHaveProperty("analysisText");
  });

  it("offers recovery retry and blocks generation when saved-work reads fail", async () => {
    db.failures = ["paid-growth-strategies"];
    render(
      <StrategyPanel
        orgId="org"
        wsId="ws"
        userId="user"
        goalId={goal}
        goalTitle="Goal"
        initialOpen
      />,
    );
    expect(screen.getByRole("button", { name: text("mp.generate") })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent(text("goals.s.recoveryFailed"));
    fireEvent.click(screen.getByRole("button", { name: text("goals.s.retryRecovery") }));
    await waitFor(() => expect(db.refetch).toHaveBeenCalledTimes(2));
    expect(db.run).not.toHaveBeenCalled();
  });
});
