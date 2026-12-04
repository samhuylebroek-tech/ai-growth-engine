import { describe, expect, it } from "vitest";
import { feedbackObjective, previewStyle } from "@/lib/content-preview";

describe("content preview", () => {
  it("shows ads as ads and email as email", () => {
    expect(previewStyle("ad")).toEqual({ kind: "ad", contentType: "Advertising copy" });
    expect(previewStyle("email").kind).toBe("email");
    expect(previewStyle("social").kind).toBe("social");
  });
  it("keeps owner feedback and current text within the brief limit", () => {
    const o = feedbackObjective("korter", "x".repeat(5000));
    expect(o.length).toBeLessThanOrEqual(1000);
    expect(o).toContain("korter");
    expect(o).toContain("Current text");
  });
});
