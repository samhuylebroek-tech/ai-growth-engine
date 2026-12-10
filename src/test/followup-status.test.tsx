import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
const db = vi.hoisted(() => ({ unknown: false }));
vi.mock("@tanstack/react-query", () => ({
  useQuery: () => ({
    data: db.unknown ? null : { title: "Prepared follow-up", status: "done", due_date: null },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { FollowupStatus } from "@/components/crm/followup-status";
afterEach(() => {
  cleanup();
  db.unknown = false;
});
describe("lead followup status (mocked caller data)", () => {
  it("keeps later rejection separate from existing task status", () => {
    render(<FollowupStatus orgId="o" wsId="w" taskId="t" noLongerFit />);
    expect(screen.getByText(/Marked done by team/)).toBeInTheDocument();
    expect(screen.getByText(/not automatically cancelled/)).toBeInTheDocument();
    expect(
      screen.getByText("Internal task only. No email or marketing message is sent."),
    ).toBeInTheDocument();
  });
  it("does not call a missing task completed or absent", () => {
    db.unknown = true;
    render(<FollowupStatus orgId="o" wsId="w" taskId="t" noLongerFit={false} />);
    expect(screen.getByRole("alert")).toHaveTextContent("progress is unknown");
  });
});
