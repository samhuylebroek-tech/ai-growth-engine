import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { translate, type MessageKey } from "@/lib/i18n/messages";

type MockQuery = {
  data: unknown;
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
  error: Error | null;
  refetch: ReturnType<typeof vi.fn>;
};

const state = vi.hoisted(() => ({
  goals: {} as MockQuery,
  lines: {} as MockQuery,
  links: {} as MockQuery,
  invalidate: vi.fn(),
  refetch: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
  from: vi.fn(),
  errorToast: vi.fn(),
}));

function query(data: unknown): MockQuery {
  return {
    data,
    isLoading: false,
    isError: false,
    isSuccess: true,
    error: null,
    refetch: state.refetch,
  };
}

function failedQuery(): MockQuery {
  return {
    data: undefined,
    isLoading: false,
    isError: true,
    isSuccess: false,
    error: new Error("read failed"),
    refetch: state.refetch,
  };
}

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: state.invalidate }),
  useQuery: ({ queryKey }: { queryKey: readonly unknown[] }) => {
    if (queryKey[0] === "growth-goals") return state.goals;
    if (queryKey[0] === "budget-lines") return state.lines;
    if (queryKey[0] === "goal-links") return state.links;
    return query([]);
  },
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({
    org: { id: "org-a" },
    workspace: { id: "workspace-a" },
    workspaceRole: "admin",
    loading: false,
    userId: "user-a",
  }),
}));
vi.mock("@/lib/i18n", () => ({
  useI18n: () => ({
    t: (key: MessageKey, vars?: Record<string, string | number>) => translate("en", key, vars),
    tag: "en",
  }),
}));
vi.mock("@/lib/pending-schema", () => ({
  growthDb: { from: state.from },
  GROWTH_PLANS_NOT_INSTALLED: "not installed",
  isNotInstalled: () => false,
  retryUnlessNotInstalled: () => false,
}));
vi.mock("sonner", () => ({ toast: { error: state.errorToast, success: vi.fn() } }));
vi.mock("@/components/growth/budget-simulator", () => ({ BudgetSimulator: () => null }));
vi.mock("@/components/growth/budget-allocation", () => ({ BudgetAllocations: () => null }));
vi.mock("@/components/growth/strategy-panel", () => ({ StrategyPanel: () => null }));
vi.mock("@/components/growth/growth-chain", () => ({ GrowthChain: () => null }));
vi.mock("@/components/growth/initiative-operations", () => ({ InitiativeOperations: () => null }));
vi.mock("@/components/growth/plan-details", () => ({ PlanDetails: () => null }));
vi.mock("@/components/growth/version-compare", () => ({ VersionCompare: () => null }));
vi.mock("@/components/growth/strategy-overlap", () => ({ StrategyOverlap: () => null }));

import { GoalsAndBudget } from "@/components/growth/goals-budget";

function goal(id: string, priority: "primary" | "secondary") {
  return {
    id,
    title: id === "goal-a" ? "Primary goal" : "Secondary goal",
    objective: "leads",
    metric: "Qualified leads",
    baseline: 0,
    target: 10,
    current_value: 2,
    due_date: null,
    priority,
    status: "active",
    unit_id: null,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  state.goals = query([]);
  state.lines = query([]);
  state.links = query({ projects: [], campaigns: [] });
  state.invalidate.mockResolvedValue(undefined);
  // A chain that can be filtered further and awaited: promotion returns the changed row, demotion no error.
  const chain: Record<string, unknown> = {};
  for (const m of ["eq", "neq"]) chain[m] = () => chain;
  chain["select"] = () => Promise.resolve({ data: [{ id: "goal-b" }], error: null });
  chain["then"] = (resolve: (v: unknown) => unknown) =>
    Promise.resolve({ error: null }).then(resolve);
  state.eq.mockReturnValue(chain);
  state.update.mockReturnValue({ eq: state.eq });
  state.from.mockReturnValue({ update: state.update });
});

afterEach(cleanup);

describe("goals and budget screen states — mocked reads, not E2E", () => {
  it("shows a goal read failure and retry instead of no goals", () => {
    state.goals = failedQuery();
    render(<GoalsAndBudget />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Goals could not be loaded. Existing goals are not shown as absent.",
    );
    expect(screen.queryByText(/No goals yet/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add goal" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(state.refetch).toHaveBeenCalledOnce();
  });

  it("shows a budget read failure instead of an empty budget or zero totals", () => {
    state.lines = failedQuery();
    render(<GoalsAndBudget />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Budget could not be loaded. Existing amounts are not shown as zero.",
    );
    expect(screen.queryByText(/No budget planned/)).not.toBeInTheDocument();
    expect(screen.queryByText("€0.00")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add budget line" })).toBeDisabled();
  });

  it("does not show zero linked work when the linked-work read failed", () => {
    state.goals = query([goal("goal-a", "primary")]);
    state.links = failedQuery();
    render(<GoalsAndBudget />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Linked projects and campaigns could not be loaded.",
    );
    expect(screen.queryByText(/0 linked work item/)).not.toBeInTheDocument();
    expect(screen.queryByText(/0 budget line/)).not.toBeInTheDocument();
  });

  it("refreshes the shared journey after a goal update", async () => {
    state.goals = query([goal("goal-a", "primary"), goal("goal-b", "secondary")]);
    render(<GoalsAndBudget />);
    fireEvent.click(screen.getByRole("button", { name: "Make primary" }));

    await waitFor(() => expect(state.update).toHaveBeenCalledWith({ priority: "primary" }));
    // One main goal per business: the previous main goal is moved back.
    await waitFor(() => expect(state.update).toHaveBeenCalledWith({ priority: "secondary" }));
    await waitFor(() =>
      expect(state.invalidate).toHaveBeenCalledWith({
        queryKey: ["officer-context", "org-a", "workspace-a"],
      }),
    );
    expect(state.invalidate).toHaveBeenCalledWith({ queryKey: ["growth-goals", "workspace-a"] });
    expect(state.invalidate).toHaveBeenCalledWith({ queryKey: ["budget-lines", "workspace-a"] });
    expect(state.invalidate).toHaveBeenCalledWith({
      queryKey: ["growth-chain", "org-a", "workspace-a"],
    });
    expect(state.invalidate).toHaveBeenCalledWith({ queryKey: ["overview"] });
    expect(state.invalidate).toHaveBeenCalledWith({ queryKey: ["command-center"] });
  });
});
