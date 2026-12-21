import { describe, expect, it } from "vitest";
import { testPaymentsBlocked } from "@/lib/payments-open";

describe("test payments on the public site", () => {
  it("never unlocks a paid plan with a test payment on the public address", () => {
    expect(testPaymentsBlocked("sandbox", "upnova.be")).toBe(true);
    expect(testPaymentsBlocked("sandbox", "www.upnova.be")).toBe(true);
    expect(testPaymentsBlocked("sandbox", "upnova.lovable.app")).toBe(true);
  });

  it("keeps test payments for local and preview checks, and live payments everywhere", () => {
    expect(testPaymentsBlocked("sandbox", "localhost")).toBe(false);
    expect(
      testPaymentsBlocked(
        "sandbox",
        "id-preview--f3ac4c01-0bfb-43a0-908f-3d1c181ccf9c.lovable.app",
      ),
    ).toBe(false);
    expect(testPaymentsBlocked("live", "upnova.be")).toBe(false);
  });
});

describe("stored file content", () => {
  it("accepts only content that matches the file type", async () => {
    const { contentMatchesExtension } = await import("@/lib/security/upload");
    const bytes = (text: string) => new TextEncoder().encode(text);
    expect(contentMatchesExtension(bytes("%PDF-1.7 ..."), "pdf")).toBe(true);
    expect(contentMatchesExtension(bytes("<html>"), "pdf")).toBe(false);
    expect(contentMatchesExtension(new Uint8Array([0x50, 0x4b, 3, 4, 0]), "docx")).toBe(true);
    expect(contentMatchesExtension(bytes("MZ\u0000\u0000"), "xlsx")).toBe(false);
    expect(contentMatchesExtension(bytes("name,price\na,1"), "csv")).toBe(true);
    expect(contentMatchesExtension(new Uint8Array([77, 90, 0, 0]), "txt")).toBe(false);
    expect(contentMatchesExtension(bytes("x"), "exe")).toBe(false);
  });
});
