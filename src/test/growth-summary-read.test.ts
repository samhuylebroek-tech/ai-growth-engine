import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  facts: [] as {
    id: string;
    key: string;
    value: string;
    verified: boolean;
    source_type: string;
    created_at: string;
  }[],
  filters: [] as [string, string][],
  cursors: [] as string[],
  fail: false,
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: async () => ({ data: 0, error: null }),
    from: (table: string) => {
      let cursor = "";
      let size = 500;
      const query = {
        select: () => query,
        eq: (field: string, value: string) => {
          if (table === "business_facts") state.filters.push([field, value]);
          return query;
        },
        order: () => query,
        limit: (n: number) => {
          size = n;
          return query;
        },
        gt: (_: string, value: string) => {
          cursor = value;
          state.cursors.push(value);
          return query;
        },
        maybeSingle: () => Promise.resolve({ data: null, error: null }),
        then: (resolve: (value: unknown) => unknown) =>
          Promise.resolve({
            data:
              table === "business_facts"
                ? state.facts.filter((f) => f.id > cursor).slice(0, size)
                : [],
            error: table === "business_facts" && state.fail ? new Error("read failed") : null,
          }).then(resolve),
      };
      return query;
    },
  },
}));

import { growthSummaryOptions } from "@/lib/growth-summary";
const rows = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: String(i).padStart(6, "0"),
    key: "Ideal customer",
    value: "QA answer",
    verified: true,
    source_type: "user",
    created_at: `2026-12-${i === n - 1 ? "10" : "01"}`,
  }));
beforeEach(() => {
  state.facts = [];
  state.filters = [];
  state.cursors = [];
  state.fail = false;
});
describe("shared Home and intelligence knowledge reads", () => {
  it("reads beyond one page with org and workspace scope on every page", async () => {
    state.facts = rows(501);
    const result = await growthSummaryOptions("org-a", "ws-a", "viewer").queryFn();
    expect(result.facts).toHaveLength(501);
    expect(result.facts[0]?.id).toBe("000500");
    expect(state.cursors).toEqual(["000499", "000500"]);
    expect(state.filters).toEqual(
      Array.from({ length: 3 }, () => [
        ["org_id", "org-a"],
        ["workspace_id", "ws-a"],
      ]).flat(),
    );
  });
  it("refuses to present a capped subset as complete business knowledge", async () => {
    state.facts = rows(5001);
    await expect(growthSummaryOptions("org-a", "ws-a", "viewer").queryFn()).rejects.toThrow(
      "completely",
    );
  });
  it("propagates a fact read failure rather than returning an empty foundation", async () => {
    state.fail = true;
    await expect(growthSummaryOptions("org-a", "ws-a", "viewer").queryFn()).rejects.toThrow(
      "read failed",
    );
  });
});
