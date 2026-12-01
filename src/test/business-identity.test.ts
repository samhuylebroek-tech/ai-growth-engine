import { describe, expect, it } from "vitest";
import { daysLeft } from "@/components/app/business-identity";

describe("goal days left on the business card", () => {
  const now = new Date("2026-12-01T10:00:00");
  it("counts the remaining days including the due day", () => {
    expect(daysLeft("2026-12-31", now)).toBe(31);
  });
  it("never shows a negative number for a passed goal", () => {
    expect(daysLeft("2026-11-01", now)).toBe(0);
  });
  it("shows nothing without a date", () => {
    expect(daysLeft(null, now)).toBeNull();
  });
});
