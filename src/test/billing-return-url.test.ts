import { describe, expect, it } from "vitest";
import { sameOriginReturnUrl } from "@/lib/billing-return-url";

const site = "https://app.example.test";

describe("Stripe return address guard", () => {
  it("keeps a page of this app", () => {
    expect(sameOriginReturnUrl(`${site}/app/billing?checkout=done`, site)).toBe(
      `${site}/app/billing?checkout=done`,
    );
  });

  it("refuses another website", () => {
    expect(() => sameOriginReturnUrl("https://evil.example.test/paid", site)).toThrow(
      "The return address must be a page of this app.",
    );
  });

  it("refuses a look-alike address that only starts with this app's name", () => {
    expect(() => sameOriginReturnUrl("https://app.example.test.evil.test/paid", site)).toThrow(
      "The return address must be a page of this app.",
    );
  });

  it("refuses another port on the same host", () => {
    expect(() => sameOriginReturnUrl("http://localhost:9999/app/billing", site)).toThrow(
      "The return address must be a page of this app.",
    );
  });

  it("refuses a non-web destination", () => {
    expect(() => sameOriginReturnUrl("javascript:alert(1)", site)).toThrow();
  });

  it.each([
    "http://app.example.test/app/billing",
    "https://user@evil.example.test/app/billing",
    "https://app.example.test@evil.example.test/app",
    "//evil.example.test/app",
    "/app/billing",
    "data:text/html,hi",
    "https://evil.example.test/?next=https://app.example.test/app",
    "https://xn--pp-example-test.evil.test/",
  ])("refuses manipulated address %s", (bad) => {
    expect(() => sameOriginReturnUrl(bad, site)).toThrow();
  });

  it("keeps an allowed address with an encoded path on this app", () => {
    expect(sameOriginReturnUrl(`${site}/app/billing?next=%2Fapp%2Foverview#plans`, site)).toBe(
      `${site}/app/billing?next=%2Fapp%2Foverview#plans`,
    );
  });
});
