import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
const state = vi.hoisted(() => ({ rpc: vi.fn(), navigate: vi.fn(), invalidate: vi.fn() }));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({ org: { id: "org-a" }, workspace: { id: "ws-a" }, userId: "user-a" }),
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => state.navigate }));
vi.mock("@tanstack/react-query", () => ({
  queryOptions: (value: unknown) => value,
  useQueryClient: () => ({ invalidateQueries: state.invalidate }),
  useQuery: (options: { queryKey: string[] }) => ({
    data: options.queryKey[0] === "growth-goals-for-execution" ? [] : { members: [] },
    isError: false,
  }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: state.rpc } }));
import { PlanReview } from "@/components/execution/plan-review";
describe("Growth Officer action handoff (mocked RPC, not staging E2E)", () => {
  beforeEach(() => {
    state.rpc.mockReset().mockResolvedValue({ data: { parent_id: "campaign-a" }, error: null });
    state.navigate.mockReset();
    state.invalidate.mockReset().mockResolvedValue(undefined);
  });
  afterEach(cleanup);
  it("opens a prefilled campaign review and creates only after confirmation", async () => {
    render(
      <PlanReview
        sourceId="message-a"
        content={"Local visibility\n- Prepare a local landing page"}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Prepare a campaign" }));
    expect(screen.getByLabelText("Plan title")).toHaveValue("Local visibility");
    expect(state.rpc).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Confirm & create" }));
    await waitFor(() => expect(state.rpc).toHaveBeenCalledTimes(1));
    expect(state.rpc).toHaveBeenCalledWith(
      "convert_execution_plan",
      expect.objectContaining({ _workspace: "ws-a", _source: "message-a", _kind: "campaign" }),
    );
    expect(state.navigate).toHaveBeenCalledWith({
      to: "/app/campaigns",
      search: { item: "campaign-a" },
    });
  });
  it("uses the same existing conversion path for internal tasks", async () => {
    render(
      <PlanReview
        sourceId="message-a"
        content={"Local visibility\n- Prepare a local landing page"}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Prepare internal tasks" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm & create" }));
    await waitFor(() => expect(state.rpc).toHaveBeenCalledTimes(1));
    expect(state.rpc).toHaveBeenCalledWith(
      "convert_execution_plan",
      expect.objectContaining({ _kind: "tasks", _source: "message-a" }),
    );
  });
});
