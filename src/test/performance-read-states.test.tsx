import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

const state = vi.hoisted(() => ({
  values: {
    data: undefined as unknown[] | undefined,
    isPending: true,
    isError: false,
    isSuccess: false,
  },
  refetch: vi.fn(),
}));
const metric = {
  id: "metric-1",
  key: "leads",
  label: "Qualified leads",
  unit: "count",
  currency: null,
  direction: "increase",
  goal_id: null,
  initiative_id: null,
  archived: false,
  created_at: "2026-12-01",
};

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));
vi.mock("@tanstack/react-query", async (original) => ({
  ...(await original<typeof import("@tanstack/react-query")>()),
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
  useQuery: (options: { queryKey: unknown[] }) => {
    const key = String(options.queryKey[0]);
    if (key === "metric-definitions")
      return { data: [metric], isSuccess: true, isLoading: false, isError: false };
    if (key === "performance-measurements") return { ...state.values, refetch: state.refetch };
    return { data: [], isSuccess: true, isLoading: false, isError: false };
  },
}));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({
    org: { id: "org-a" },
    workspace: { id: "ws-a" },
    workspaceRole: "viewer",
    loading: false,
  }),
}));
vi.mock("@/lib/i18n", () => ({
  useI18n: () => ({ t: (key: string) => key, tag: "en" }),
}));
vi.mock("@/lib/pending-schema", () => ({
  growthDb: {},
  isNotInstalled: () => false,
  retryUnlessNotInstalled: () => false,
  PERFORMANCE_NOT_INSTALLED: "Unavailable",
}));
vi.mock("@/components/performance/parts", () => ({
  MetricChart: () => null,
  Reliability: () => null,
  RecordValueForm: () => null,
  sel: "",
  statusClass: () => "",
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { PerformanceBoard } from "@/components/performance/performance-board";

describe("performance measurement read states", () => {
  beforeEach(() => {
    state.values = { data: undefined, isPending: true, isError: false, isSuccess: false };
    vi.clearAllMocks();
  });
  afterEach(cleanup);

  it("does not call metrics empty or waiting while measurements load", () => {
    render(<PerformanceBoard />);
    expect(screen.getByRole("status")).toHaveTextContent("performance.valuesLoading");
    expect(screen.queryByText("performance.noValues")).toBeNull();
    expect(screen.queryByText("performance.waiting")).toBeNull();
  });

  it("shows a retryable unavailable state instead of no values after a failed read", () => {
    state.values = { data: undefined, isPending: false, isError: true, isSuccess: false };
    render(<PerformanceBoard />);
    expect(screen.getByRole("alert")).toHaveTextContent("performance.valuesFailed");
    expect(screen.queryByText("performance.noValues")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "performance.retry" }));
    expect(state.refetch).toHaveBeenCalledTimes(1);
  });

  it("shows no values only after a successful empty measurement read", () => {
    state.values = { data: [], isPending: false, isError: false, isSuccess: true };
    render(<PerformanceBoard />);
    expect(screen.getByText("performance.noValues")).toBeInTheDocument();
    expect(screen.getByText("performance.waiting")).toBeInTheDocument();
  });
});
