import { describe, expect, it } from "vitest";
import {
  inferCustomerType,
  inferMarketReach,
  inferRepeat,
  inferSalesCycle,
} from "@/lib/onboarding/suggest";

const of = (description: string) => ({ profile: { description } });

describe("onboarding suggestions", () => {
  it("treats an osteopathy practice in Meise as a local market of private patients", () => {
    const k = of("Osteopathie praktijk in Meise voor patiënten van alle leeftijden");
    expect(inferMarketReach(k)?.value).toBe("local");
    expect(inferCustomerType(k)?.value).toBe("b2c");
  });
  it("treats a restaurant in Ternat as local", () => {
    expect(inferMarketReach(of("Restaurant in Ternat, reserveer je tafel"))?.value).toBe("local");
  });
  it("treats an app for Flanders as regional, not local", () => {
    expect(inferMarketReach(of("Een app voor gezinnen in heel Vlaanderen"))?.value).toBe(
      "regional",
    );
  });
  it("treats an online platform without a region as national", () => {
    expect(inferMarketReach(of("SaaS platform for accountants"))?.value).toBe("national");
  });
  it("does not match a short word inside a longer one", () => {
    expect(inferMarketReach(of("Verhuur van apparatuur"))).toBeNull();
  });
  it("suggests nothing when nothing is known", () => {
    expect(inferMarketReach({})).toBeNull();
    expect(inferCustomerType({})).toBeNull();
  });
  it("recognises business customers", () => {
    expect(inferCustomerType(of("Boekhouding voor kmo en bedrijven"))?.value).toBe("b2b");
  });
});

describe("sales cycle and repeat suggestions", () => {
  const k = (d: string) => ({ profile: { description: d } });
  it("restaurant decides same day and returns often", () => {
    expect(inferSalesCycle(k("Restaurant in Ternat"))?.value).toBe("same_day");
    expect(inferRepeat(k("Restaurant in Ternat"))?.value).toBe("often");
  });
  it("B2B takes weeks; subscription is detected", () => {
    expect(inferSalesCycle(k("Software voor kmo"))?.value).toBe("weeks");
    expect(inferRepeat(k("SaaS met maandelijks abonnement"))?.value).toBe("subscription");
  });
  it("practice takes days; unknown gives nothing", () => {
    expect(inferSalesCycle(k("Osteopathie praktijk Meise"))?.value).toBe("days");
    expect(inferSalesCycle({})).toBeNull();
  });
});
