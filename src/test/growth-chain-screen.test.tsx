import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
const state = vi.hoisted(() => ({ metricError: false, valueError: false, valueLoading: false }));
vi.mock("@tanstack/react-query", () => ({
  queryOptions: (options: unknown) => options,
  useQuery: (o: { queryKey: unknown[] }) => {
    if (o.queryKey[0] === "metric-definitions")
      return {
        data: [],
        isSuccess: !state.metricError,
        isLoading: false,
        isError: state.metricError,
        error: new Error("denied"),
      };
    if (o.queryKey[0] === "performance-measurements")
      return {
        data: state.valueLoading ? undefined : [],
        isLoading: state.valueLoading,
        isError: state.valueError,
        error: new Error("denied"),
      };
    return {
      data: {
        opportunity: null,
        strategies: 0,
        plans: [],
        initiatives: [],
        initiativeIds: [],
        work: [],
        tasks: [],
      },
      isLoading: false,
      isError: false,
    };
  },
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: React.PropsWithChildren) => <span>{children}</span>,
}));
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ t: (key: string) => key }) }));
import { GrowthChain } from "@/components/growth/growth-chain";
beforeEach(() => {
  state.metricError = false;
  state.valueError = false;
  state.valueLoading = false;
});
afterEach(cleanup);
describe("growth chain read states — mocked reads, not E2E", () => {
  it.each(["metricError", "valueError"] as const)(
    "shows a failure rather than missing results after %s",
    (key) => {
      state[key] = true;
      render(<GrowthChain orgId="org-a" wsId="workspace-a" goalId="goal-a" />);
      fireEvent.click(screen.getByRole("button", { name: "goals.chain.title" }));
      expect(screen.getByRole("alert")).toHaveTextContent("goals.chain.failed");
      expect(screen.queryByText("goals.chain.s.results")).not.toBeInTheDocument();
    },
  );
  it("waits for measurements rather than declaring results absent", () => {
    state.valueLoading = true;
    render(<GrowthChain orgId="org-a" wsId="workspace-a" goalId="goal-a" />);
    fireEvent.click(screen.getByRole("button", { name: "goals.chain.title" }));
    expect(screen.getByRole("status")).toHaveTextContent("goals.chain.loading");
    expect(screen.queryByText("goals.chain.s.results")).not.toBeInTheDocument();
  });
});
