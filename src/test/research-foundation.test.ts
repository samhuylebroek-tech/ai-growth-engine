import { describe, expect, it } from "vitest";
import { researchFoundation } from "@/lib/brain/research-foundation";

const fact = (key: string, verified: boolean, value = "Business answer") => ({
  id: key,
  key,
  value,
  verified,
  source_type: verified ? "user" : "ai_assumption",
});
describe("research foundation shared with Nova's verified facts", () => {
  it("keeps contradictory confirmed facts in review rather than choosing one", () => {
    const row = researchFoundation(
      [fact("Markets", true, "Belgium"), { ...fact("Markets", true, "France"), id: "other" }],
      true,
    ).find((r) => r.key === "region");
    expect(row?.state).toBe("review");
    expect(row?.confirmed).toHaveLength(2);
  });
  it("restores confirmed offering, audience, region and positioning from business facts", () => {
    const rows = researchFoundation(
      [
        fact("Products/services", true),
        fact("Ideal customer", true),
        fact("Geographic limits", true),
        fact("Unique selling points", true),
      ],
      true,
    );
    expect(rows.map((r) => r.state)).toEqual(["known", "known", "known", "known"]);
  });
  it("keeps AI and website suggestions out of confirmed knowledge", () => {
    const rows = researchFoundation(
      [fact("Target audience", false), { ...fact("Markets", false), source_type: "website" }],
      true,
    );
    expect(rows.find((r) => r.key === "audience")).toMatchObject({
      state: "review",
      confirmed: [],
    });
    expect(rows.find((r) => r.key === "region")).toMatchObject({ state: "review", confirmed: [] });
  });
  it("recognizes the persisted discovery audience label", () => {
    expect(
      researchFoundation([fact("Target audiences", true)], true).find((r) => r.key === "audience")
        ?.state,
    ).toBe("known");
  });
  it("does not report absence after an incomplete read", () => {
    expect(researchFoundation([], false).map((r) => r.state)).toEqual([
      "unknown",
      "unknown",
      "unknown",
      "unknown",
    ]);
    expect(researchFoundation([], true).map((r) => r.state)).toEqual([
      "missing",
      "missing",
      "missing",
      "missing",
    ]);
  });
  it("does not promote empty answers or opportunity hypotheses into market knowledge", () => {
    expect(
      researchFoundation(
        [fact("Positioning", true, " "), fact("Opportunity: positioning", true)],
        true,
      ).find((r) => r.key === "positioning")?.state,
    ).toBe("missing");
  });
});
