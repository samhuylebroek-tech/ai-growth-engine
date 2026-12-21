import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
const db = vi.hoisted(() => ({
  org: "org-a",
  role: "admin",
  wsRole: "admin" as string | undefined,
  ws: "ws-a",
  failRead: false,
  failWrite: false,
  rows: new Map<string, { config: unknown; updated_at: string }>(),
  filters: [] as Array<Record<string, unknown>>,
}));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({
    org: { id: db.org },
    workspace: { id: db.ws },
    role: db.role,
    workspaceRole: db.wsRole,
  }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      if (table !== "workspace_extensions") throw Error("No confirmed facts may be written");
      const filters: Record<string, unknown> = {};
      let mode = "read";
      let input: Record<string, unknown> = {};
      const key = () =>
        `${filters["org_id"]}:${filters["workspace_id"]}:${filters["extension_key"]}`;
      const query = {
        select: () => query,
        eq: (column: string, value: unknown) => {
          filters[column] = value;
          return query;
        },
        update: (value: Record<string, unknown>) => {
          mode = "update";
          input = value;
          return query;
        },
        insert: async (value: Record<string, unknown>) => {
          if (db.failWrite) return { error: { code: "42501" } };
          const k = `${value["org_id"]}:${value["workspace_id"]}:${value["extension_key"]}`;
          if (db.rows.has(k)) return { error: { code: "23505" } };
          db.rows.set(k, { config: value["config"], updated_at: String(value["updated_at"]) });
          return { error: null };
        },
        maybeSingle: async () => {
          db.filters.push({ ...filters });
          if (db.failRead && mode === "read") return { data: null, error: Error("read failed") };
          if (db.failWrite && mode === "update")
            return { data: null, error: Error("write failed") };
          const row = db.rows.get(key());
          if (mode === "update") {
            if (row?.updated_at !== filters["updated_at"]) return { data: null, error: null };
            const next = { config: input["config"], updated_at: String(input["updated_at"]) };
            db.rows.set(key(), next);
            return { data: next, error: null };
          }
          return { data: row ?? null, error: null };
        },
      };
      return query;
    },
  },
}));
import { useWorkspaceDraft } from "@/components/onboarding/use-workspace-draft";
function Form({ editable = true }: { editable?: boolean }) {
  const [text, setText] = useState("");
  const draft = useWorkspaceDraft({
    name: "customers",
    baseline: "confirmed-1",
    ready: true,
    editable,
    value: { text },
    restore: (p) => setText((p as { text: string }).text),
  });
  return (
    <>
      <p role="status">{draft.status}</p>
      {draft.loaded && (
        <input aria-label="Audience" value={text} onChange={(e) => setText(e.target.value)} />
      )}
      <button onClick={() => void draft.flush()}>Save draft</button>
    </>
  );
}
function open(editable = true) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <Form editable={editable} />
    </QueryClientProvider>,
  );
}
afterEach(cleanup);
beforeEach(() => {
  db.rows.clear();
  db.filters = [];
  db.org = "org-a";
  db.role = "admin";
  db.wsRole = "admin";
  db.ws = "ws-a";
  db.failRead = false;
  db.failWrite = false;
});
describe("onboarding autosave screen (mocked Cloud, not real E2E)", () => {
  it("autosaves typed input and restores it after remount/reload", async () => {
    const first = open();
    await screen.findByLabelText("Audience");
    fireEvent.change(screen.getByLabelText("Audience"), { target: { value: "Local shops" } });
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("saved"));
    await waitFor(() => expect(JSON.stringify([...db.rows.values()])).toContain("Local shops"));
    first.unmount();
    open();
    expect(await screen.findByLabelText("Audience")).toHaveValue("Local shops");
  });
  it("does not rewrite an unchanged matching concept after reload", async () => {
    const key = "org-a:ws-a:onboarding-draft-v1:customers";
    db.rows.set(key, {
      config: { version: 1, baseline: "confirmed-1", payload: { text: "Saved audience" } },
      updated_at: "2026-12-10T10:00:00.000Z",
    });
    open();
    expect(await screen.findByLabelText("Audience")).toHaveValue("Saved audience");
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("saved"));
    expect(db.rows.get(key)?.updated_at).toBe("2026-12-10T10:00:00.000Z");
  });
  it("never restores a different workspace and scopes reads by organization and workspace", async () => {
    const first = open();
    await screen.findByLabelText("Audience");
    fireEvent.change(screen.getByLabelText("Audience"), { target: { value: "Private a" } });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(JSON.stringify([...db.rows.values()])).toContain("Private a"));
    first.unmount();
    db.ws = "ws-b";
    open();
    expect(await screen.findByLabelText("Audience")).toHaveValue("");
    expect(db.filters).toEqual(
      expect.arrayContaining([expect.objectContaining({ org_id: "org-a", workspace_id: "ws-b" })]),
    );
  });
  it("shows failed saving and keeps input for an explicit retry", async () => {
    db.failWrite = true;
    open();
    await screen.findByLabelText("Audience");
    fireEvent.change(screen.getByLabelText("Audience"), { target: { value: "Keep me" } });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("failed"));
    expect(screen.getByLabelText("Audience")).toHaveValue("Keep me");
    db.failWrite = false;
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(JSON.stringify([...db.rows.values()])).toContain("Keep me"));
  });
  it("does not allow editing after a failed initial read and can retry the read", async () => {
    db.failRead = true;
    open();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("failed"));
    expect(screen.queryByLabelText("Audience")).toBeNull();
    expect(db.rows.size).toBe(0);
    db.failRead = false;
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await screen.findByLabelText("Audience");
  });
  it("saves the concept of an editor of the business", async () => {
    db.role = "editor";
    db.wsRole = "editor";
    open();
    await screen.findByLabelText("Audience");
    fireEvent.change(screen.getByLabelText("Audience"), {
      target: { value: "Editor concept" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(db.rows.size).toBe(1));
  });
  it("does not claim persistence for a member, who may not save concepts", async () => {
    db.role = "member";
    db.wsRole = "member";
    open();
    await screen.findByLabelText("Audience");
    fireEvent.change(screen.getByLabelText("Audience"), {
      target: { value: "Unconfirmed editor input" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    expect(screen.getByRole("status")).toHaveTextContent("unavailable");
    expect(db.rows.size).toBe(0);
  });
  it("does not persist for a read-only viewer", async () => {
    open(false);
    await screen.findByLabelText("Audience");
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    expect(db.rows.size).toBe(0);
  });
});
