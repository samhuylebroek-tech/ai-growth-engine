import { describe, expect, it } from "vitest";
import { brainOverview, brainProgress } from "@/lib/brain/overview";

const f = (key: string, source_type: string, verified: boolean) => ({
  id: key + source_type,
  key,
  value: "x",
  source_type,
  verified,
});
const counts = { documents: 0, competitors: 0, goals: 0, websiteChecks: 0 };
const get = (s: ReturnType<typeof brainOverview>, k: string) => s.find((x) => x.key === k)!;

describe("company brain overview", () => {
  it("counts confirmed profile fields and verified facts as known", () => {
    const s = brainOverview(
      { offerings: ["Menu"] },
      [f("Ideal customer", "user", true)],
      true,
      counts,
    );
    expect(get(s, "offerings").state).toBe("known");
    expect(get(s, "icp").state).toBe("known");
  });
  it("never upgrades unverified website or AI facts to confirmed", () => {
    const s = brainOverview(
      null,
      [f("Market", "website", false), f("Positioning", "ai_assumption", false)],
      true,
      counts,
    );
    expect(get(s, "region")).toMatchObject({
      state: "review",
      provenance: { confirmed: 0, external: 1, ai: 0 },
    });
    expect(get(s, "market").provenance.ai).toBe(1);
  });
  it("says missing only after a complete read", () => {
    expect(get(brainOverview(null, [], true, counts), "icp").state).toBe("missing");
    expect(get(brainOverview(null, [], false, counts), "icp").state).toBe("unknown");
  });
  it("treats an unreadable record count as unknown, not empty", () => {
    const s = brainOverview(null, [], true, { ...counts, documents: null });
    expect(get(s, "documents").state).toBe("unknown");
  });
  it("uses linked records such as documents and goals", () => {
    const s = brainOverview(null, [], true, { ...counts, documents: 3, goals: 1 });
    expect(get(s, "documents").state).toBe("known");
    expect(brainProgress(s).known).toBe(2);
  });
});
