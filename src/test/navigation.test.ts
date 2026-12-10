import { describe, expect, it } from "vitest";
import {
  FALLBACK_GROUP,
  NAVIGATION,
  SECONDARY_GROUPS,
  primaryNavigation,
  navigationDomain,
  navigationGroupKey,
} from "@/lib/navigation";
import { MESSAGES } from "@/lib/i18n/messages";

// Reference architecture, phase B: five destinations along the growth journey, Nova as a panel rather than a
// destination, at most seven tabs per destination, and every existing page reachable from exactly one place.
const pages = () => NAVIGATION.flatMap((g) => g.items.map((i) => i.to));

describe("navigation", () => {
  it("has exactly five destinations in journey order", () => {
    expect(primaryNavigation.map((g) => g.domain)).toEqual([
      "today",
      "business",
      "plan",
      "execution",
      "results",
    ]);
  });

  it("keeps every destination to seven tabs or fewer", () => {
    for (const g of NAVIGATION) expect(g.items.length, g.group).toBeLessThanOrEqual(7);
  });

  it("lists every page exactly once", () => {
    const all = pages();
    expect(new Set(all).size).toBe(all.length);
  });

  it("keeps every previously reachable URL in the menu", () => {
    const before = [
      "/app/overview",
      "/app/growth-officer",
      "/app/profile",
      "/app/documents",
      "/app/notifications",
      "/app/goals",
      "/app",
      "/app/approvals",
      "/app/content",
      "/app/tasks",
      "/app/opportunities",
      "/app/seo",
      "/app/leads",
      "/app/pipeline",
      "/app/business",
      "/app/performance",
      "/app/revenue",
      "/app/costs",
      "/app/reports",
      "/app/settings",
      "/app/integrations",
      "/app/billing",
      "/app/organization",
      "/app/test-guide",
      "/app/campaigns",
      "/app/projects",
      "/app/agents",
      "/app/intelligence",
      "/app/modules",
      "/app/competitors",
      "/app/actions",
      "/app/activity",
      "/app/experiments",
      "/app/improvements",
      "/app/economics",
    ];
    expect([...pages()].sort()).toEqual([...before].sort());
  });

  it("places pages in the destinations the architecture names", () => {
    const at = (to: string) =>
      navigationDomain(NAVIGATION.find((g) => g.items.some((i) => i.to === to))?.group)?.domain;
    expect(at("/app/overview")).toBe("today");
    expect(at("/app/profile")).toBe("business");
    expect(at("/app/competitors")).toBe("business");
    expect(at("/app/goals")).toBe("plan");
    expect(at("/app/opportunities")).toBe("plan");
    expect(at("/app/content")).toBe("execution");
    expect(at("/app/approvals")).toBe("execution");
    expect(at("/app/leads")).toBe("execution");
    expect(at("/app/reports")).toBe("results");
    expect(at("/app/revenue")).toBe("results");
  });

  it("keeps Nova out of the destinations and expert tools out of daily work", () => {
    expect(primaryNavigation.map((d) => d.to)).not.toContain("/app/growth-officer");
    const daily = NAVIGATION.filter((g) => navigationDomain(g.group)).flatMap((g) =>
      g.items.map((i) => i.to),
    );
    expect(daily).not.toContain("/app/agents");
    expect(daily).not.toContain("/app/economics");
    expect(daily).not.toContain("/app/integrations");
  });

  it("gives each destination one tab group, keeps settings separate and falls back to Today", () => {
    for (const group of NAVIGATION.filter(
      (g) => !(SECONDARY_GROUPS as readonly string[]).includes(g.group),
    ))
      expect(navigationDomain(group.group), group.group).toBeDefined();
    for (const d of primaryNavigation) {
      expect(d.groups.length, d.domain).toBe(1);
      expect(NAVIGATION.find((g) => g.group === d.groups[0])?.items.map((i) => i.to)).toContain(
        d.to,
      );
    }
    expect(navigationDomain(FALLBACK_GROUP)?.domain).toBe("today");
  });

  it("names every group and destination in every language", () => {
    for (const locale of Object.keys(MESSAGES) as (keyof typeof MESSAGES)[]) {
      const m = MESSAGES[locale] as Record<string, string>;
      for (const g of NAVIGATION)
        expect(m[navigationGroupKey(g.group)], `${locale} ${g.group}`).toBeTruthy();
      for (const d of primaryNavigation) {
        expect(m[`ux.destQ.${d.domain}`], locale).toBeTruthy();
        expect(m[`ux.nova.s.${d.domain}.1`], locale).toBeTruthy();
      }
    }
  });
});
