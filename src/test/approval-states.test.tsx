import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

const state = vi.hoisted(() => ({
  data: undefined as unknown[] | undefined,
  isLoading: false,
  isError: false,
  refetch: vi.fn(),
}));

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  createFileRoute: () => (options: Record<string, unknown>) => ({ options }),
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
  useQuery: (options: { queryKey: unknown[] }) =>
    options.queryKey[0] === "approvals"
      ? {
          data: state.data,
          isLoading: state.isLoading,
          isError: state.isError,
          refetch: state.refetch,
        }
      : { data: [], isLoading: false, isError: false, refetch: vi.fn() },
}));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({
    org: { id: "org-a" },
    workspace: { id: "ws-a" },
    role: "viewer",
    workspaceRole: "viewer",
  }),
}));
vi.mock("@/lib/i18n", () => ({
  useI18n: () => ({ t: (key: string) => key, tag: "en" }),
}));
vi.mock("@/components/integrations/external-approvals-notice", () => ({
  ExternalApprovalsNotice: () => null,
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { Route } from "@/routes/_authenticated/app.approvals";

function open() {
  const Component = Route.options.component!;
  return render(<Component />);
}

describe("approval read states", () => {
  beforeEach(() => {
    state.data = undefined;
    state.isLoading = false;
    state.isError = false;
    vi.clearAllMocks();
  });
  afterEach(cleanup);

  it("does not show an empty approval queue while loading", () => {
    state.isLoading = true;
    open();
    expect(screen.getByRole("status")).toHaveTextContent("apv.loading");
    expect(screen.queryByText("apv.emptyPending")).toBeNull();
  });

  it("does not show an empty approval queue after a failed read", () => {
    state.isError = true;
    open();
    expect(screen.getByRole("alert")).toHaveTextContent("apv.loadFailed");
    expect(screen.queryByText("apv.emptyPending")).toBeNull();
  });

  it("shows the empty queue only after a successful empty read", () => {
    state.data = [];
    open();
    expect(screen.getByText("apv.emptyPending")).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
