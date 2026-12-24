import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

const db = vi.hoisted(() => ({
  insert: vi.fn(),
  update: vi.fn(),
  facts: [] as Record<string, unknown>[],
  invalidate: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  createFileRoute: () => (options: Record<string, unknown>) => ({ options }),
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: db.invalidate }),
  useQuery: () => ({
    data: { bp: null, facts: db.facts, complete: true },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({
    org: { id: "org-a" },
    workspace: { id: "ws-a" },
    workspaceRole: "editor",
  }),
}));
vi.mock("@/lib/i18n", () => ({
  readLocale: () => "en",
  useI18n: () => ({ t: (key: string) => key }),
}));
vi.mock("@/components/app/brain-map", () => ({ BrainMap: () => null }));
vi.mock("@/components/app/business-understanding", () => ({ BusinessUnderstanding: () => null }));
vi.mock("@/components/app/fact-conflicts", () => ({ FactConflicts: () => null }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({ insert: db.insert, update: db.update }),
  },
}));
vi.mock("@/lib/pending-schema", () => ({ growthDb: { rpc: vi.fn() } }));
vi.mock("sonner", () => ({ toast: { success: db.success, error: db.error } }));

import { Route } from "@/routes/_authenticated/app.profile";

describe("business fact submission", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.facts = [];
    db.insert.mockResolvedValue({ error: null });
  });
  afterEach(cleanup);

  it("writes only once when the form is submitted twice before completion", async () => {
    let finish!: (value: { error: null }) => void;
    db.insert.mockImplementation(
      () =>
        new Promise<{ error: null }>((resolve) => {
          finish = resolve;
        }),
    );
    const Component = Route.options.component!;
    render(<Component />);
    // Facts sit behind the details disclosure for beginners.
    fireEvent.click(screen.getByRole("button", { name: "ux.brain.details" }));

    fireEvent.change(screen.getByLabelText("account.profile.topicLabel"), {
      target: { value: "Average order value" },
    });
    fireEvent.change(screen.getByLabelText("account.profile.fact"), {
      target: { value: "EUR 75" },
    });
    const button = screen.getByRole("button", { name: "account.profile.add" });
    const form = button.closest("form");
    if (!form) throw new Error("Missing fact form");
    fireEvent.submit(form);
    fireEvent.submit(form);

    expect(db.insert).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();
    finish({ error: null });
    await waitFor(() => expect(db.success).toHaveBeenCalledWith("account.saved"));
    expect(db.insert).toHaveBeenCalledTimes(1);
  });

  it("keeps entered values and restores the submit action after a failure", async () => {
    db.insert.mockResolvedValue({ error: { message: "failed" } });
    const Component = Route.options.component!;
    render(<Component />);
    // Facts sit behind the details disclosure for beginners.
    fireEvent.click(screen.getByRole("button", { name: "ux.brain.details" }));
    fireEvent.change(screen.getByLabelText("account.profile.topicLabel"), {
      target: { value: "Average order value" },
    });
    fireEvent.change(screen.getByLabelText("account.profile.fact"), {
      target: { value: "EUR 75" },
    });
    fireEvent.click(screen.getByRole("button", { name: "account.profile.add" }));
    await waitFor(() => expect(db.error).toHaveBeenCalledWith("account.profile.addFailed"));
    expect(screen.getByLabelText("account.profile.topicLabel")).toHaveValue("Average order value");
    expect(screen.getByLabelText("account.profile.fact")).toHaveValue("EUR 75");
    expect(screen.getByRole("button", { name: "account.profile.add" })).toBeEnabled();
  });

  it("adds a reviewable correction without overwriting the original fact or source", async () => {
    db.facts = [
      {
        id: "a0000000-0000-4000-8000-000000000001",
        key: "Brand positioning",
        value: "Original sourced wording",
        source_type: "document",
        source_ref: "document:strategy-deck",
        confidence: 0.8,
        verified: true,
        created_at: "2026-12-01",
      },
    ];
    const Component = Route.options.component!;
    render(<Component />);
    // Facts sit behind the details disclosure for beginners.
    fireEvent.click(screen.getByRole("button", { name: "ux.brain.details" }));
    fireEvent.click(screen.getByLabelText("account.profile.editFact"));
    fireEvent.change(screen.getByLabelText("account.profile.editValue"), {
      target: { value: "Corrected wording" },
    });
    fireEvent.click(screen.getByRole("button", { name: "account.profile.saveCorrection" }));
    await waitFor(() =>
      expect(db.insert).toHaveBeenCalledWith({
        org_id: "org-a",
        workspace_id: "ws-a",
        key: "Brand positioning",
        value: "Corrected wording",
        source_type: "user",
        source_ref: "Customer correction of fact a0000000-0000-4000-8000-000000000001",
        verified: false,
      }),
    );
    expect(db.update).not.toHaveBeenCalled();
    expect(db.facts[0]).toMatchObject({
      value: "Original sourced wording",
      source_ref: "document:strategy-deck",
    });
    await waitFor(() => expect(db.success).toHaveBeenCalledWith("account.profile.correctionSaved"));
  });
});
