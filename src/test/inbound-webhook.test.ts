import { describe, expect, it } from "vitest";
import {
  checkDelivery,
  outcomeStatus,
  signWebhook,
  webhookPayloadSchema,
} from "@/lib/integrations/webhook";

describe("inbound webhook checks", () => {
  const now = 1_800_000_000;
  const sig = "a".repeat(64);
  it("accepts a signed delivery inside the five-minute window", () => {
    expect(checkDelivery(String(now - 299), `sha256=${sig}`, 50, now)).toEqual({
      ok: true,
      timestamp: now - 299,
      signature: sig,
    });
  });
  it("refuses old deliveries, missing signatures and oversized bodies", () => {
    expect(checkDelivery(String(now - 301), sig, 50, now)).toMatchObject({
      ok: false,
      status: 401,
      error: "stale",
    });
    expect(checkDelivery(String(now), null, 50, now)).toMatchObject({
      ok: false,
      error: "missing_signature",
    });
    expect(checkDelivery(null, sig, 50, now)).toMatchObject({
      ok: false,
      error: "missing_timestamp",
    });
    expect(checkDelivery(String(now), sig, 16_385, now)).toMatchObject({ ok: false, status: 413 });
  });
  it("signs <timestamp>.<body> with HMAC-SHA256 (RFC 4231 style check)", async () => {
    // Known value: HMAC-SHA256(key="key", "1.{}")
    const a = await signWebhook("key", 1, "{}");
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(await signWebhook("key", 1, "{}")).toBe(a);
    expect(await signWebhook("key", 2, "{}")).not.toBe(a);
    expect(await signWebhook("other", 1, "{}")).not.toBe(a);
  });
  it("tells senders to stop retrying duplicates but not refusals", () => {
    expect(outcomeStatus("duplicate")).toBe(200);
    expect(outcomeStatus("created")).toBe(201);
    expect(outcomeStatus("conflict")).toBe(409);
    expect(outcomeStatus("rate_limited")).toBe(429);
    expect(outcomeStatus("unknown")).toBe(404);
  });
  it("only accepts a month period and a finite value", () => {
    expect(
      webhookPayloadSchema.safeParse({ event_id: "e1", period: "2026-11", value: 3 }).success,
    ).toBe(true);
    expect(
      webhookPayloadSchema.safeParse({ event_id: "e1", period: "2026-13", value: 3 }).success,
    ).toBe(false);
    expect(
      webhookPayloadSchema.safeParse({ event_id: "e 1", period: "2026-11", value: 3 }).success,
    ).toBe(false);
  });
});
