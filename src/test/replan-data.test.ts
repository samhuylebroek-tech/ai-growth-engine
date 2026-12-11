import { beforeEach, describe, expect, it, vi } from "vitest";
const db = vi.hoisted(() => ({
  rows: {} as Record<string, { id: string; created_at: string; proposal_id?: string }[]>,
  failed: false,
  filters: vi.fn(),
}));
vi.mock("@/lib/pending-schema", () => ({
  retryUnlessNotInstalled: false,
  growthDb: {
    from: (table: string) => {
      let cursor = "";
      const q = {
        select: () => q,
        eq: (key: string, value: string) => {
          db.filters(table, key, value);
          return q;
        },
        lte: () => q,
        order: () => q,
        limit: () => q,
        gt: (_key: string, value: string) => {
          cursor = value;
          return q;
        },
        then: (resolve: (r: unknown) => void) =>
          resolve(
            db.failed
              ? { data: null, error: new Error("denied") }
              : {
                  data: (db.rows[table] ?? []).filter((r) => r.id > cursor).slice(0, 100),
                  error: null,
                },
          ),
      };
      return q;
    },
  },
}));
import { replanOptions } from "@/components/execution/replan-data";
describe("complete replan read (mocked caller data)", () => {
  beforeEach(() => {
    db.rows = {};
    db.failed = false;
    vi.clearAllMocks();
  });
  it("keeps the oldest of 201 proposals and all 1001 decisions under tenant predicates", async () => {
    const date = "2026-12-01";
    db.rows["task_replan_proposals"] = Array.from({ length: 201 }, (_, i) => ({
      id: String(i).padStart(5, "0"),
      created_at: date,
    }));
    db.rows["task_replan_decisions"] = Array.from({ length: 1001 }, (_, i) => ({
      id: String(i).padStart(5, "0"),
      created_at: date,
      proposal_id: "00000",
    }));
    const result = await replanOptions("org", "ws").queryFn();
    expect(result.proposals).toHaveLength(201);
    expect(result.decisions).toHaveLength(1001);
    expect(result.decisions[0]?.proposal_id).toBe("00000");
    for (const table of Object.keys(db.rows)) {
      expect(db.filters).toHaveBeenCalledWith(table, "org_id", "org");
      expect(db.filters).toHaveBeenCalledWith(table, "workspace_id", "ws");
    }
  });
  it("refuses a failed read instead of returning empty counts", async () => {
    db.failed = true;
    await expect(replanOptions("org", "ws").queryFn()).rejects.toThrow("denied");
  });
});
