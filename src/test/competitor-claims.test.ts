import { describe, expect, it } from "vitest";
import { COMPETITOR_CLAIMS_LABEL, competitorClaimText } from "@/lib/competitor-claims";

describe("competitor claim trust boundary", () => {
  it("keeps a sourced statement visible without promoting it to confirmed evidence", () => {
    const text = competitorClaimText({
      statement: "A fabricated market claim remains attributable",
      source_url: "https://rival.example/claim",
      observed_at: "2026-12-09T10:00:00Z",
    });
    expect(text).toContain("team-supplied competitor claim; independently unverified");
    expect(text).toContain("A fabricated market claim remains attributable");
    expect(text).toContain("reported source https://rival.example/claim");
    expect(text).toContain("reported observation date 2026-12-09");
    expect(text).not.toContain("confirmed competitor");
  });

  it("does not treat a missing source or snapshot as proof or as a reason to hide manual evidence", () => {
    const text = competitorClaimText({
      statement: "Manual observation",
      source_url: null,
      observed_at: "2026-12-01T10:00:00Z",
    });
    expect(text).toContain("Manual observation");
    expect(text).toContain("reported source not supplied");
    expect(COMPETITOR_CLAIMS_LABEL).toContain("snapshot reference is not verification");
  });
});
