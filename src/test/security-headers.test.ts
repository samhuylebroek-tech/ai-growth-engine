import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, hostKind, securityHeaders } from "@/lib/security-headers";

const BACKEND = "https://abc.supabase.co";

describe("security headers", () => {
  it("treats the custom domain and published addresses as public", () => {
    for (const host of [
      "upnova.be",
      "www.upnova.be",
      "upnova.lovable.app",
      "project--f3ac4c01-0bfb-43a0-908f-3d1c181ccf9c.lovable.app",
      "id-preview--x.lovable.app.evil.example",
      "evil-lovable.app",
    ])
      expect(hostKind(host), host).toBe("public");
  });

  it("recognises local and preview hosts only by their exact shape", () => {
    expect(hostKind("localhost")).toBe("local");
    expect(hostKind("127.0.0.1")).toBe("local");
    for (const host of [
      "id-preview--f3ac4c01-0bfb-43a0-908f-3d1c181ccf9c.lovable.app",
      "id-preview-6--f3ac4c01-0bfb-43a0-908f-3d1c181ccf9c.lovable.app",
      "preview--upnova.lovable.app",
      "project--f3ac4c01-0bfb-43a0-908f-3d1c181ccf9c-dev.lovable.app",
      "f3ac4c01-0bfb-43a0-908f-3d1c181ccf9c.lovableproject.com",
      "live--f3ac4c01-0bfb-43a0-908f-3d1c181ccf9c.team.lovable.app",
    ])
      expect(hostKind(host), host).toBe("preview");
  });

  it("bans framing and restricts sources on public hosts", () => {
    const headers = securityHeaders("upnova.be", BACKEND);
    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["Strict-Transport-Security"]).toBe("max-age=31536000");
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    const csp = headers["Content-Security-Policy"] ?? "";
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("https://abc.supabase.co wss://abc.supabase.co");
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).not.toContain("*");
    expect(csp).not.toContain("lovable");
  });

  it("keeps the editor preview frameable and local pages free of HTTPS pinning", () => {
    const preview = securityHeaders("id-preview--x.lovable.app", BACKEND);
    expect(preview["Content-Security-Policy"]).toBeUndefined();
    expect(preview["X-Frame-Options"]).toBeUndefined();
    expect(preview["X-Content-Type-Options"]).toBe("nosniff");
    expect(securityHeaders("localhost", BACKEND)["Strict-Transport-Security"]).toBeUndefined();
  });

  it("never widens the policy for a missing or non-HTTPS backend address", () => {
    expect(contentSecurityPolicy(undefined)).toContain("connect-src 'self' https://api.stripe.com");
    expect(contentSecurityPolicy("http://abc.supabase.co")).not.toContain("abc.supabase.co");
    expect(contentSecurityPolicy("not a url")).not.toContain("not a url");
  });
});

describe("bounded body reading", () => {
  it("stops a body without a declared length at the limit", async () => {
    const { readBoundedText } = await import("@/lib/request-limits");
    const stream = (size: number) =>
      new ReadableStream<Uint8Array>({
        start(controller) {
          for (let sent = 0; sent < size; sent += 1000)
            controller.enqueue(new Uint8Array(1000).fill(97));
          controller.close();
        },
      });
    const request = (size: number) =>
      new Request("https://upnova.be/x", {
        method: "POST",
        body: stream(size),
        duplex: "half",
      } as RequestInit);
    expect(await readBoundedText(request(50_000), 16_384)).toBeNull();
    expect((await readBoundedText(request(4_000), 16_384))?.length).toBe(4_000);
  });

  it("refuses a declared length above the limit without reading", async () => {
    const { readBoundedText } = await import("@/lib/request-limits");
    const request = new Request("https://upnova.be/x", {
      method: "POST",
      body: "small",
      headers: { "content-length": "999999" },
    });
    expect(await readBoundedText(request, 16_384)).toBeNull();
  });
});
