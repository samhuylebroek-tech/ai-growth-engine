import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
const db = vi.hoisted(() => ({
  rpc: vi.fn(),
  items: vi.fn(),
  execute: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  invalidate: vi.fn(),
}));
vi.mock("@/lib/ai.functions", () => ({ executeTaskRun: vi.fn() }));
vi.mock("@tanstack/react-start", async (original) => ({
  ...(await original<typeof import("@tanstack/react-start")>()),
  useServerFn: () => db.execute,
}));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({ org: { id: "org" }, workspace: { id: "ws" }, workspaceRole: "admin" }),
}));
vi.mock("@/components/execution/cycle-history", () => ({ CycleHistory: () => null }));
vi.mock("@/components/execution/task-runs-data", () => ({
  taskExecutionOptions: () => ({ queryKey: ["runs"] }),
}));
vi.mock("@/components/execution/cycle-data", () => ({
  cycleOptions: () => ({ queryKey: ["cycles"] }),
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: db.invalidate }),
  useQuery: (o: { queryKey: string[] }) => ({
    data:
      o.queryKey[0] === "runs"
        ? {
            settings: { mode: 3, max_parallel: 1, paused: false, monthly_credit_cap: 100 },
            runs: [],
            monthUsed: 0,
          }
        : { cycles: [] },
    isError: false,
  }),
}));
vi.mock("sonner", () => ({
  toast: { info: vi.fn(), message: vi.fn(), success: db.success, error: db.error },
}));
vi.mock("@/lib/pending-schema", () => ({
  isNotInstalled: () => false,
  growthDb: {
    rpc: db.rpc,
    from: () => {
      const q = {
        select: () => q,
        eq: () => q,
        then: (resolve: (v: unknown) => void) => db.items().then(resolve),
      };
      return q;
    },
  },
}));
import { ExecutionBar } from "@/components/execution/execution-bar";
describe("execution cycle confirmation (mocked server, no paid calls)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.rpc.mockResolvedValueOnce({
      data: { id: "cycle", queued: 1, awaiting: 0, skipped: 0 },
      error: null,
    });
    db.items.mockResolvedValue({ data: [{ run_id: "run" }], error: null });
    db.execute.mockResolvedValue({ ok: true, data: { status: "succeeded" } });
    db.invalidate.mockResolvedValue(undefined);
  });
  afterEach(cleanup);
  it("does not execute or finish a cycle whose items cannot be read", async () => {
    db.items.mockResolvedValue({ data: null, error: { message: "denied" } });
    render(<ExecutionBar />);
    fireEvent.click(screen.getByRole("button", { name: "Run a cycle" }));
    await waitFor(() => expect(db.error).toHaveBeenCalledOnce());
    expect(db.execute).not.toHaveBeenCalled();
    expect(db.rpc).toHaveBeenCalledTimes(1);
    expect(db.success).not.toHaveBeenCalled();
  });
  it.each(["refused", "open"])("does not claim completion for a %s receipt", async (state) => {
    db.rpc.mockResolvedValueOnce({
      data: { id: "cycle", status: "open", summary: {} },
      error: state === "refused" ? { message: "denied" } : null,
    });
    render(<ExecutionBar />);
    fireEvent.click(screen.getByRole("button", { name: "Run a cycle" }));
    await waitFor(() => expect(db.error).toHaveBeenCalledOnce());
    expect(db.success).not.toHaveBeenCalled();
  });
  it("reports confirmed completion with recorded credits", async () => {
    db.rpc.mockResolvedValueOnce({
      data: { id: "cycle", status: "completed", summary: { credits: 4 } },
      error: null,
    });
    render(<ExecutionBar />);
    fireEvent.click(screen.getByRole("button", { name: "Run a cycle" }));
    await waitFor(() =>
      expect(db.success).toHaveBeenCalledWith("Cycle finished: 1 done, 0 not completed, 4 credits"),
    );
  });
});
