import { describe, expect, it } from "vitest";
import { normalWebsite } from "@/lib/competitor-website";

describe("competitor website", () => {
  it("accepts an empty value and adds https when left out", () => {
    expect(normalWebsite("  ")).toBe("");
    expect(normalWebsite("example.com")).toBe("https://example.com");
    expect(normalWebsite("https://example.com/")).toBe("https://example.com");
  });
  it("refuses text that is not a web address", () => {
    expect(normalWebsite("not a url")).toBeNull();
    expect(normalWebsite("localhost")).toBeNull();
  });
});
