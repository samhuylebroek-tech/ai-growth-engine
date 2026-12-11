import { describe, it, expect } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { readStrategyAnalysis } from "@/lib/security/context";

const scope = { orgId: "org-a", workspaceId: "ws-a" };
const baseMessage = {
  id: "answer-a",
  conversation_id: "conv-a",
  org_id: "org-a",
  role: "assistant",
  content: "[hypothesis] Explore local demand",
};
const parent = { id: "conv-a", org_id: "org-a", workspace_id: "ws-a", user_id: "user-a" };
function client(message = baseMessage, conversation = parent, fail = "") {
  const filters: [string, string, unknown][] = [];
  const selects: [string, string][] = [];
  const db = {
    from(table: string) {
      let row: Record<string, unknown> | null = {
        ...(table === "messages" ? message : conversation),
      };
      const q = {
        select: (columns: string) => {
          selects.push([table, columns]);
          return q;
        },
        eq: (column: string, value: unknown) => {
          filters.push([table, column, value]);
          if (row?.[column] !== value) row = null;
          return q;
        },
        maybeSingle: async () => ({
          data: row,
          error: fail === table ? new Error("denied") : null,
        }),
      };
      return q;
    },
  } as unknown as SupabaseClient<Database>;
  return { db, filters, selects };
}
describe("explicit private Nova analysis source — no inference", () => {
  it("refetches the exact assistant answer and checks organization, workspace and requester", async () => {
    const c = client();
    expect(await readStrategyAnalysis(c.db, scope, "answer-a", "user-a")).toEqual({
      id: "answer-a",
      text: baseMessage.content,
      truncated: false,
    });
    expect(c.filters).toContainEqual(["conversations", "workspace_id", "ws-a"]);
    expect(c.filters).toContainEqual(["conversations", "user_id", "user-a"]);
    expect(c.filters).toContainEqual(["messages", "org_id", "org-a"]);
  });
  it.each([
    { ...parent, workspace_id: "ws-b" },
    { ...parent, org_id: "org-b" },
    { ...parent, user_id: "user-b" },
  ])("refuses a foreign private parent %#", async (foreign) => {
    await expect(
      readStrategyAnalysis(client(baseMessage, foreign).db, scope, "answer-a", "user-a"),
    ).rejects.toThrow("unavailable");
  });
  it.each(["messages", "conversations"])("fails closed on %s read errors", async (table) => {
    await expect(
      readStrategyAnalysis(client(baseMessage, parent, table).db, scope, "answer-a", "user-a"),
    ).rejects.toThrow("unavailable");
  });
  it("refuses a user message or an unknown source rather than substituting the latest answer", async () => {
    await expect(
      readStrategyAnalysis(
        client({ ...baseMessage, role: "user" }).db,
        scope,
        "answer-a",
        "user-a",
      ),
    ).rejects.toThrow();
    await expect(
      readStrategyAnalysis(client().db, scope, "other-answer", "user-a"),
    ).rejects.toThrow();
  });
  it("does not read answer content until its private parent has been authorized", async () => {
    const c = client(baseMessage, { ...parent, workspace_id: "ws-b" });
    await expect(readStrategyAnalysis(c.db, scope, "answer-a", "user-a")).rejects.toThrow();
    expect(c.selects).toEqual([
      ["messages", "id,conversation_id,role"],
      ["conversations", "id"],
    ]);
  });
  it("bounds a long selected answer and reports the excerpt", async () => {
    const result = await readStrategyAnalysis(
      client({ ...baseMessage, content: "x".repeat(6001) }).db,
      scope,
      "answer-a",
      "user-a",
    );
    expect(result.text).toHaveLength(6000);
    expect(result.truncated).toBe(true);
  });
  it("retains the source register in a long selected research analysis", async () => {
    const content =
      "x".repeat(7000) +
      "\n\n### Public web sources / Publieke webbronnen / Sources web publiques\nR1: https://example.com/report";
    const result = await readStrategyAnalysis(
      client({ ...baseMessage, content }).db,
      scope,
      "answer-a",
      "user-a",
    );
    expect(result.text.length).toBeLessThanOrEqual(6000);
    expect(result.text).toContain("https://example.com/report");
    expect(result.truncated).toBe(true);
  });
  it("keeps all bounded server sources when shortening a long analysis", async () => {
    const { researchReceipt } = await import("@/lib/public-research");
    const sources = Array.from({ length: 5 }, (_, n) => ({
      ref: `R${n + 1}`,
      title: "x".repeat(200),
      url: `https://example.com/${n}/` + "x".repeat(470),
      excerpt: "excerpt",
    }));
    const content =
      "a".repeat(12000) +
      researchReceipt({ query: "x".repeat(300), searchedAt: "2026-12-11T00:00:00Z", sources });
    const result = await readStrategyAnalysis(
      client({ ...baseMessage, content }).db,
      scope,
      "answer-a",
      "user-a",
    );
    expect(result.text.length).toBeLessThanOrEqual(6000);
    for (const source of sources) expect(result.text).toContain(source.url);
  });
});
