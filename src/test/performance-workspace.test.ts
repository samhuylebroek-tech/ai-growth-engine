import { describe, expect, it } from "vitest";
import { performanceSearch } from "@/lib/performance-workspace";
describe("performance workspace scope", () => {
  it("preserves a selected unit instead of broadening into workspace totals", () => {
    expect(
      performanceSearch({ unit: "b0000000-0000-0000-0000-000000000001", view: "economics" }),
    ).toEqual({ unit: "b0000000-0000-0000-0000-000000000001", view: "overview" });
  });
  it("allows directly opening a supported whole-business view", () => {
    expect(performanceSearch({ view: "revenue" })).toEqual({ view: "revenue" });
  });
  it("rejects unknown view and malformed unit inputs", () => {
    expect(performanceSearch({ view: "invented", unit: "invalid" })).toEqual({});
  });
});
