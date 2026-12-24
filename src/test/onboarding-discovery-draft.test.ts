import { describe, expect, it } from "vitest";
import { confirmedDiscoveryFacts, discoverySource } from "@/lib/onboarding/discovery-draft";

const fact = (key: string, value: string, verified = true, created_at = "2026-12-01") => ({
  id: "a0000000-0000-4000-8000-000000000001",
  key,
  value,
  verified,
  created_at,
  source_type: "website",
  source_ref: "https://example.test",
  confidence: 0.8,
});

describe("confirmed basics draft restoration", () => {
  it("restores knowledge stored only as confirmed business facts", () => {
    const rows = confirmedDiscoveryFacts(null, [
      fact("Brand positioning", "Premium local service"),
      fact("Tone of voice", "Warm and clear"),
      fact("Unique selling points", "Same-day help"),
      fact("Marketing channels", "Search and referrals"),
      fact("Company identity", "North Studio"),
    ]);
    expect(rows.map((row) => [row.key, row.value, row.accepted])).toEqual([
      ["company_identity", "North Studio", true],
      ["positioning", "Premium local service", true],
      ["tone", "Warm and clear", true],
      ["usps", "Same-day help", true],
      ["channels", "Search and referrals", true],
    ]);
  });

  it("does not silently accept an unverified website or AI claim", () => {
    expect(
      confirmedDiscoveryFacts(null, [fact("Brand positioning", "Uncertain claim", false)]),
    ).toEqual([]);
  });

  it("preserves a non-URL source for unchanged saves and creates a user correction for changes", () => {
    const original = {
      ...fact("Brand positioning", "Original sourced wording"),
      source_type: "document",
      source_ref: "document:strategy-deck",
    };
    const row = confirmedDiscoveryFacts(null, [original]).find((f) => f.key === "positioning");
    if (!row) throw new Error("Missing restored positioning fact");
    expect(discoverySource(row)).toEqual({
      source_type: "document",
      source_ref: "document:strategy-deck",
    });
    expect(discoverySource({ ...row, value: "Corrected wording" })).toEqual({
      source_type: "user",
      source_ref: "Customer correction of fact a0000000-0000-4000-8000-000000000001",
    });
    expect(original.value).toBe("Original sourced wording");
    expect(original.source_ref).toBe("document:strategy-deck");
  });

  it("uses profile columns for stored profile fields and the newest confirmed auxiliary fact", () => {
    const rows = confirmedDiscoveryFacts({ offerings: ["Consulting"] }, [
      fact("Tone of voice", "Old", true, "2026-11-01"),
      fact("tone", "Current", true, "2026-12-02"),
    ]);
    expect(rows.find((row) => row.key === "offerings")?.value).toBe("Consulting");
    expect(rows.find((row) => row.key === "tone")?.value).toBe("Current");
  });
});
