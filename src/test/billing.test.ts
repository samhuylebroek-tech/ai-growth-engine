import { describe, expect, it } from "vitest";
import {
  chargeMatchesListPrice,
  isSellablePlan,
  mapStripeStatus,
  parsePriceId,
  priceIdFor,
} from "@/lib/billing";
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
    // The four fixed plans from the pricing document.
    for (const plan of ["essential", "growth", "pro", "business"] as const)
      expect(parsePriceId(priceIdFor(plan, "monthly"))).toEqual({ plan, cycle: "monthly" });
    expect(parsePriceId("enterprise_monthly")).toBeNull();
    expect(parsePriceId(undefined)).toBeNull();
  });
  it("sells only the four current plans, never an earlier one", () => {
    for (const plan of ["essential", "growth", "pro", "business"])
      expect(isSellablePlan(plan)).toBe(true);
    for (const plan of ["starter", "professional", "agency", "trial", "enterprise"])
      expect(isSellablePlan(plan)).toBe(false);
  });
  it("refuses checkout when the charged amount differs from the listed price", () => {
    expect(chargeMatchesListPrice(14900, "eur", 149)).toBe(true);
    expect(chargeMatchesListPrice(1900, "EUR", "19.00")).toBe(true);
    // The earlier Business price of 399 must never be charged for a plan listed at 149.
    expect(chargeMatchesListPrice(39900, "eur", 149)).toBe(false);
    expect(chargeMatchesListPrice(14900, "usd", 149)).toBe(false);
    expect(chargeMatchesListPrice(null, "eur", 149)).toBe(false);
    expect(chargeMatchesListPrice(0, "eur", 0)).toBe(false);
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

import { subscriptionSyncArgs } from "@/lib/billing-sync";
describe("subscriptionSyncArgs", () => {
  const sub = (over: object = {}) => ({
    id: "evt_1",
    type: "customer.subscription.updated",
    created: 1_700_000_000,
    data: {
      object: {
        id: "sub_1",
        status: "active",
        customer: "cus_1",
        cancel_at_period_end: true,
        metadata: { orgId: "11111111-1111-4111-8111-111111111111" },
        items: {
          data: [
            { current_period_end: 1_702_000_000, price: { lookup_key: "professional_yearly" } },
          ],
        },
        ...over,
      },
    },
  });
  it("maps plan, cycle, cancellation and period end", () => {
    const a = subscriptionSyncArgs(sub(), "sandbox")!;
    expect([a._plan, a._cycle, a._status, a._cancel_at_end]).toEqual([
      "professional",
      "yearly",
      "active",
      true,
    ]);
    expect(a._period_end).toBe(new Date(1_702_000_000_000).toISOString());
  });
  it("treats a deleted subscription as canceled", () => {
    expect(
      subscriptionSyncArgs({ ...sub(), type: "customer.subscription.deleted" }, "sandbox")!._status,
    ).toBe("canceled");
  });
  it("refuses events without a valid organization", () => {
    expect(subscriptionSyncArgs(sub({ metadata: { orgId: "x" } }), "sandbox")).toBeNull();
  });
});

import { paymentReversalArgs, reversalChargeId } from "@/lib/billing-sync";
describe("paymentReversalArgs", () => {
  const charge = { id: "ch_1", amount: 1900, amount_refunded: 633, customer: "cus_1" };
  const ev = (type: string, object: object) => ({
    id: "evt_9",
    type,
    created: 1,
    data: { object },
  });
  it("reports the refunded part of a charge", () => {
    const e = ev("charge.refunded", charge);
    expect(reversalChargeId(e)).toBe("ch_1");
    expect(paymentReversalArgs(e, "sandbox", charge)).toEqual({
      _event_id: "evt_9",
      _env: "sandbox",
      _event_type: "charge.refunded",
      _customer: "cus_1",
      _charge: "ch_1",
      _charge_amount: 1900,
      _reversed_amount: 633,
    });
  });
  it("counts a dispute on top of earlier refunds, never above the charge", () => {
    const e = ev("charge.dispute.created", { id: "du_1", charge: "ch_1", amount: 1900 });
    expect(reversalChargeId(e)).toBe("ch_1");
    expect(paymentReversalArgs(e, "live", charge)?._reversed_amount).toBe(1900);
  });
  it("refuses other events and charges without a customer or amount", () => {
    expect(paymentReversalArgs(ev("invoice.paid", charge), "sandbox", charge)).toBeNull();
    const e = ev("charge.refunded", charge);
    expect(paymentReversalArgs(e, "sandbox", { ...charge, customer: null })).toBeNull();
    expect(paymentReversalArgs(e, "sandbox", { ...charge, amount: 0 })).toBeNull();
    expect(paymentReversalArgs(e, "sandbox", { ...charge, amount_refunded: -5 })).toBeNull();
  });
});
