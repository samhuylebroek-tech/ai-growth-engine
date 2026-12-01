import { describe, expect, it } from "vitest";
import { mapStripeStatus, parsePriceId, priceIdFor } from "@/lib/billing";
import { verifySignature } from "@/lib/stripe.server";

describe("billing rules", () => {
  it("cancelling at period end keeps access until Stripe ends the subscription", () => {
    expect(mapStripeStatus("active")).toBe("active");
    expect(mapStripeStatus("canceled")).toBe("canceled");
  });
  it("failed or unfinished payments never grant access", () => {
    for (const s of ["past_due", "unpaid", "incomplete", "paused"])
      expect(mapStripeStatus(s)).toBe("past_due");
    expect(mapStripeStatus("incomplete_expired")).toBe("canceled");
  });
  it("only known plan prices map to plans", () => {
    expect(parsePriceId(priceIdFor("professional", "yearly"))).toEqual({
      plan: "professional",
      cycle: "yearly",
    });
    expect(parsePriceId("enterprise_monthly")).toBeNull();
    expect(parsePriceId(undefined)).toBeNull();
  });
  it("rejects forged or old payment notifications", async () => {
    const secret = "whsec_test";
    const body = '{"id":"evt_1"}';
    const t = 1_700_000_000;
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const sig = Buffer.from(
      new Uint8Array(
        await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${body}`)),
      ),
    ).toString("hex");
    await expect(verifySignature(body, `t=${t},v1=${sig}`, secret, t)).resolves.toBeUndefined();
    await expect(verifySignature(body, `t=${t},v1=${"0".repeat(64)}`, secret, t)).rejects.toThrow();
    await expect(verifySignature(body, `t=${t},v1=${sig}`, secret, t + 600)).rejects.toThrow();
  });
});
