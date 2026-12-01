import { describe, expect, it } from "vitest";
import {
  FALLBACK_GROUP,
  NAVIGATION,
  SECONDARY_GROUPS,
  primaryNavigation,
  navigationDomain,
} from "@/lib/navigation";

// Information architecture rules from the UX workstream: destinations follow the growth journey, no destination
// carries so many tabs that they stop fitting, and every page is reachable from exactly one place.
describe("navigation", () => {
  it("orders destinations along the growth journey", () => {
    expect(primaryNavigation.map((g) => g.domain)).toEqual([
      "overview",
      "campaigns",
      "leads",
      "impact",
    ]);
  });

  it("keeps every destination to seven tabs or fewer", () => {
    for (const g of NAVIGATION) expect(g.items.length, g.group).toBeLessThanOrEqual(7);
  });

  it("lists every page exactly once", () => {
    const all = NAVIGATION.flatMap((g) => g.items.map((i) => i.to));
    expect(new Set(all).size).toBe(all.length);
  });

  it("keeps the assistant on the daily overview and expert tools out of the daily destinations", () => {
    const overview = NAVIGATION.find((g) => g.group === "Overview");
    expect(overview?.items.map((i) => i.to)).toContain("/app/growth-officer");
    const daily = NAVIGATION.filter((g) => navigationDomain(g.group)).flatMap((g) =>
      g.items.map((i) => i.to),
    );
    expect(daily).not.toContain("/app/agents");
    expect(daily).not.toContain("/app/economics");
  });

  it("keeps approvals with marketing and opens planning from My Growth Plan", () => {
    const marketing = NAVIGATION.find((g) => g.group === "Campaigns");
    expect(marketing?.items.map((i) => i.to)).toContain("/app/approvals");
    expect(marketing?.items.map((i) => i.to)).toContain("/app/content");
    expect(primaryNavigation.find((g) => g.domain === "campaigns")?.to).toBe("/app/goals");
    expect(NAVIGATION.flatMap((g) => g.items.map((i) => i.to))).toContain("/app/campaigns");
    expect(NAVIGATION.flatMap((g) => g.items.map((i) => i.to))).toContain("/app/overview");
  });

  it("falls back to an existing destination", () => {
    expect(NAVIGATION.some((g) => g.group === FALLBACK_GROUP)).toBe(true);
  });
  it("gives each daily destination exactly one tab group and keeps settings separate", () => {
    for (const group of NAVIGATION.filter(
      (g) => !(SECONDARY_GROUPS as readonly string[]).includes(g.group),
    ))
      expect(navigationDomain(group.group), group.group).toBeDefined();
    for (const d of primaryNavigation) expect(d.groups.length, d.domain).toBe(1);
    expect(navigationDomain("Leads")?.domain).toBe("leads");
    expect(navigationDomain("Results")?.domain).toBe("impact");
    expect(NAVIGATION.find((g) => g.group === "Organization")?.items.map((i) => i.to)).toContain(
      "/app/integrations",
    );
  });
});
