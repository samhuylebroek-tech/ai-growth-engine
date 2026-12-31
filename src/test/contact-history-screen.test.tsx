import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
const db = vi.hoisted(() => ({
  query: null as null | (() => Promise<unknown>),
  filters: vi.fn(),
  reads: vi.fn(),
  missing: false,
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/lib/environment", () => ({ browserEnvironment: () => "staging" }));
vi.mock("@tanstack/react-query", () => ({
  useQuery: (o: { queryFn: () => Promise<unknown> }) => {
    db.query = o.queryFn;
    return { isLoading: true };
  },
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      const own = {
        id: "submission",
        contact_id: "contact",
        message: "Enquiry",
        created_at: "2026-12-01",
      };
      const rows: Record<string, { id: string }[]> = {
        crm_deals: [],
        tasks: [],
        lead_submissions: [own],
        lead_decisions: [],
        lead_followups: [],
      };
      let cursor = "";
      const q = {
        select: () => q,
        eq: (k: string, v: string) => {
          db.filters(table, k, v);
          return q;
        },
        lte: () => q,
        order: () => q,
        limit: () => q,
        in: (k: string, v: string[]) => {
          db.filters(table, k, v);
          return q;
        },
        gt: (_k: string, v: string) => {
          cursor = v;
          return q;
        },
        maybeSingle: async () => {
          db.reads(table);
          return {
            data: db.missing ? null : { id: "contact", name: "Contact", status: "archived" },
            error: null,
          };
        },
        then: (resolve: (v: unknown) => void) => {
          db.reads(table);
          resolve({ data: (rows[table] ?? []).filter((r) => r.id > cursor), error: null });
        },
      };
      return q;
    },
  },
}));
import { ContactHistory } from "@/components/crm/contact-history";
describe("contact history parent-scoped reading (mocked caller transport)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.query = null;
    db.missing = false;
  });
  afterEach(cleanup);
  it("verifies the contact first and keeps tenant scope and exact lead identities on every source", async () => {
    render(<ContactHistory orgId="org" wsId="ws" contactId="contact" />);
    if (!db.query) throw new Error("Missing query");
    await db.query();
    expect(db.filters).toHaveBeenCalledWith("crm_contacts", "id", "contact");
    for (const table of [
      "crm_contacts",
      "crm_deals",
      "tasks",
      "lead_submissions",
      "lead_decisions",
      "lead_followups",
    ]) {
      expect(db.filters).toHaveBeenCalledWith(table, "org_id", "org");
      expect(db.filters).toHaveBeenCalledWith(table, "workspace_id", "ws");
    }
    expect(db.filters).toHaveBeenCalledWith("lead_submissions", "contact_id", "contact");
    expect(db.filters).toHaveBeenCalledWith("lead_decisions", "submission_id", ["submission"]);
    expect(db.reads.mock.calls[0]?.[0]).toBe("crm_contacts");
  });
  it("does not read any child source when the parent is missing or unreadable", async () => {
    db.missing = true;
    render(<ContactHistory orgId="org" wsId="ws" contactId="contact" />);
    if (!db.query) throw new Error("Missing query");
    await expect(db.query()).rejects.toThrow("Contact unavailable");
    expect(db.reads).toHaveBeenCalledTimes(1);
  });
});
