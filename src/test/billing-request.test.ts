import { describe, expect, it } from "vitest";
import { checkoutIdempotencyKey } from "@/lib/billing-request";

describe("checkout request identity", () => {
  it("reuses the same customer and session keys for a retry of one checkout", () => {
    const org = "11111111-1111-4111-8111-111111111111";
    const request = "22222222-2222-4222-8222-222222222222";
    expect(checkoutIdempotencyKey("sandbox", org, request, "session")).toBe(
      `ai-growth:checkout:sandbox:${org}:${request}:session`,
    );
    expect(checkoutIdempotencyKey("sandbox", org, request, "session")).toBe(
      checkoutIdempotencyKey("sandbox", org, request, "session"),
    );
  });

  it("separates customers, sessions, organizations and environments", () => {
    const org = "11111111-1111-4111-8111-111111111111";
    const otherOrg = "33333333-3333-4333-8333-333333333333";
    const request = "22222222-2222-4222-8222-222222222222";
    const session = checkoutIdempotencyKey("sandbox", org, request, "session");
    expect(checkoutIdempotencyKey("sandbox", org, request, "customer")).not.toBe(session);
    expect(checkoutIdempotencyKey("sandbox", otherOrg, request, "session")).not.toBe(session);
    expect(checkoutIdempotencyKey("live", org, request, "session")).not.toBe(session);
  });
});
