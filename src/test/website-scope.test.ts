import { describe, expect, it } from "vitest";
import { decideWebsiteScope as d } from "@/lib/website-scope";

const base = {
  registeredWebsite: "https://www.bakkerij.be",
  confirmOtherDomain: false,
  otherHostsToday: [],
};
describe("website analysis scope", () => {
  it("allows the registered site and its subdomains", () => {
    expect(d({ ...base, requestedUrl: "https://bakkerij.be/menu" }).ok).toBe(true);
    expect(d({ ...base, requestedUrl: "shop.bakkerij.be" }).ok).toBe(true);
  });
  it("refuses other and look-alike domains without confirmation", () => {
    for (const u of ["https://other.be", "https://bakkerij.be.evil.com", "https://evilbakkerij.be"])
      expect(d({ ...base, requestedUrl: u })).toEqual({ ok: false, reason: "needs_confirmation" });
  });
  it("allows one confirmed other domain per day", () => {
    const c = { ...base, confirmOtherDomain: true };
    expect(d({ ...c, requestedUrl: "https://other.be" })).toEqual({
      ok: true,
      host: "other.be",
      other: true,
    });
    expect(d({ ...c, requestedUrl: "https://other.be/x", otherHostsToday: ["other.be"] }).ok).toBe(
      true,
    );
    expect(
      d({ ...c, requestedUrl: "https://third.be", otherHostsToday: ["https://other.be"] }),
    ).toEqual({ ok: false, reason: "daily_cap" });
  });
  it("refuses invalid and non-web addresses", () => {
    expect(d({ ...base, requestedUrl: "javascript:alert(1)" }).ok).toBe(false);
    expect(d({ ...base, requestedUrl: "localhost" }).ok).toBe(false);
  });
});
