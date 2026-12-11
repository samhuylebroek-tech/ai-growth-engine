import { describe, expect, it } from "vitest";
import { nextNovaKnowledgeArea } from "@/lib/nova";
import type { Area } from "@/lib/business-understanding";

const area = (key: string, status: Area["status"]): Area => ({
  key: key as Area["key"],
  status,
  discoverable: false,
});

describe("Nova proactive knowledge guidance", () => {
  it("asks about a conflict before offering more marketing work", () => {
    const result = nextNovaKnowledgeArea([
      area("customers", "missing"),
      area("offerings", "conflicting"),
    ]);
    expect(result?.key).toBe("offerings");
  });

  it("asks only one question and never treats unknown or confirmed topics as missing", () => {
    expect(
      nextNovaKnowledgeArea([area("customers", "unknown"), area("sales", "confirmed")]),
    ).toBeNull();
    expect(
      nextNovaKnowledgeArea([area("customers", "unknown"), area("sales", "estimated")])?.key,
    ).toBe("sales");
  });
});
