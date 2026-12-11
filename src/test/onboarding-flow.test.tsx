import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
const state = vi.hoisted(() => ({
  search: {} as { section?: string; goal?: string },
  readFailed: false,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  createFileRoute: () => (options: Record<string, unknown>) => ({
    options,
    useSearch: () => state.search,
  }),
  Link: ({
    to,
    search,
    children,
  }: {
    to: string;
    search?: Record<string, string>;
    children: ReactNode;
  }) => <a href={to + (search ? `?${new URLSearchParams(search)}` : "")}>{children}</a>,
  useNavigate: () => vi.fn(),
}));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({ org: { id: "org-a" }, workspace: { id: "ws-a" }, workspaceRole: "viewer" }),
}));
vi.mock("@/lib/i18n", () => ({
  readLocale: () => "nl",
  useI18n: () => ({ t: (key: string) => key }),
}));
vi.mock("@/lib/ai.functions", () => ({ discoverBusiness: vi.fn() }));
vi.mock("@/components/documents/workspace", () => ({
  DocumentsWorkspace: () => <div data-testid="existing-documents">Existing document workflow</div>,
}));
vi.mock("@/components/growth/growth-journey", () => ({ GrowthJourney: () => null }));
vi.mock("@/components/app/nova", () => ({ NovaGuide: () => null }));
vi.mock("@/components/onboarding/plan-launch", () => ({
  PlanLaunch: ({ goalId }: { goalId?: string }) => (
    <div data-testid="existing-plan">{goalId ?? "primary"}</div>
  ),
}));
vi.mock("@/components/onboarding/guided", () => ({
  useGuidedData: () => ({
    isPending: false,
    isError: state.readFailed,
    data: { profile: { onboarding_completed_at: "2026-12-10" }, facts: [], complete: true },
    refetch: vi.fn(),
  }),
  GuidedOverview: () => <div data-testid="overview" />,
  UnderstandingSummary: () => <div data-testid="confirmed-summary" />,
  SectionForm: ({ section, goalId }: { section: string; goalId?: string }) => (
    <div data-testid="questions">{`${section}:${goalId ?? ""}`}</div>
  ),
}));
import { Route } from "@/routes/_authenticated/app.onboarding";
afterEach(cleanup);
beforeEach(() => {
  state.search = {};
  state.readFailed = false;
});
function open() {
  const Component = Route.options.component!;
  return render(<Component />);
}
describe("onboarding route composition (mocked child workflows)", () => {
  it("opens existing documents within onboarding and then links to customer questions", () => {
    state.search = { section: "documents" };
    open();
    expect(screen.getByTestId("existing-documents")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ux.ob.continue" })).toHaveAttribute(
      "href",
      "/app/onboarding?section=customers",
    );
  });
  it("hands the reviewed summary to existing business analysis without starting AI", () => {
    state.search = { section: "summary" };
    open();
    expect(screen.getByTestId("confirmed-summary")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ux.ob.analysis" })).toHaveAttribute(
      "href",
      "/app/intelligence",
    );
  });
  it("keeps the newly created goal through documents, questions and the planning handoff", () => {
    state.search = { section: "documents", goal: "saved-goal" };
    open();
    expect(screen.getByRole("link", { name: "ux.ob.continue" })).toHaveAttribute(
      "href",
      "/app/onboarding?section=customers&goal=saved-goal",
    );

    state.search = { section: "customers", goal: "saved-goal" };
    open();
    expect(screen.getAllByTestId("questions").at(-1)).toHaveTextContent("customers:saved-goal");

    state.search = { section: "summary", goal: "saved-goal" };
    open();
    expect(screen.getByRole("link", { name: "ux.ob.plan" })).toHaveAttribute(
      "href",
      "/app/onboarding?section=plan&goal=saved-goal",
    );
  });
  it("preserves direct access to the existing goal-specific planning flow", () => {
    state.search = { section: "plan", goal: "saved-goal" };
    open();
    expect(screen.getByTestId("existing-plan")).toHaveTextContent("saved-goal");
  });
  it("keeps all six existing question sections reachable at their original URLs", () => {
    for (const section of [
      "customers",
      "sales",
      "challenges",
      "resources",
      "ambitions",
      "constraints",
    ]) {
      state.search = { section };
      const view = open();
      expect(screen.getByTestId("questions")).toHaveTextContent(section);
      view.unmount();
    }
  });
  it("does not turn a failed business read into an empty confirmed summary", () => {
    state.search = { section: "summary" };
    state.readFailed = true;
    open();
    expect(screen.getByRole("alert")).toHaveTextContent("ob.readFailed");
    expect(screen.queryByTestId("confirmed-summary")).toBeNull();
  });
});
