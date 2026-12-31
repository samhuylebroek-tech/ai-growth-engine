import { describe, it, expect } from "vitest";
import { leadVisitorHash, visitorAddress, LEAD_VISITOR_LIMIT_PER_HOUR } from "@/lib/lead-visitor";

describe("enquiry form visitor fingerprint", () => {
  const day = new Date("2026-12-21T10:00:00Z");
  it("keeps the owner's limit of five enquiries per visitor per hour", () => {
    expect(LEAD_VISITOR_LIMIT_PER_HOUR).toBe(5);
  });
  it("is a one-way value the database accepts and never contains the address", async () => {
    const hash = await leadVisitorHash("secret-a", "203.0.113.7", day);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain("203");
  });
  it("is the same for one visitor within a day and different for another visitor", async () => {
    const one = await leadVisitorHash("secret-a", "203.0.113.7", day);
    expect(await leadVisitorHash("secret-a", "203.0.113.7", new Date("2026-12-21T23:59:00Z"))).toBe(
      one,
    );
    expect(await leadVisitorHash("secret-a", "203.0.113.8", day)).not.toBe(one);
  });
  it("changes every day and cannot be recomputed without the server key", async () => {
    const one = await leadVisitorHash("secret-a", "203.0.113.7", day);
    expect(
      await leadVisitorHash("secret-a", "203.0.113.7", new Date("2026-12-22T00:00:01Z")),
    ).not.toBe(one);
    expect(await leadVisitorHash("secret-b", "203.0.113.7", day)).not.toBe(one);
  });
  it("uses the first proxy address and puts unreadable addresses in one strict bucket", () => {
    expect(visitorAddress("203.0.113.7", "198.51.100.1")).toBe("203.0.113.7");
    expect(visitorAddress(undefined, "198.51.100.1, 10.0.0.1")).toBe("198.51.100.1");
    expect(visitorAddress(null, "2001:DB8::1")).toBe("2001:db8::1");
    expect(visitorAddress("<script>", null)).toBe("unknown");
    expect(visitorAddress(undefined, undefined)).toBe("unknown");
  });
});
