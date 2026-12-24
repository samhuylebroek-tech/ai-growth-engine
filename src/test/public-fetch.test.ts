import { describe, expect, it, vi } from "vitest";
import { fetchPublicPage } from "@/lib/security/fetch-public";
import { validatePublicUrl } from "@/lib/security/url";
const pub = async () => ["93.184.216.34"];

describe("bounded public website fetch", () => {
  it("rejects private, obfuscated and IP literal destinations before fetching", async () => {
    for (const url of [
      "http://127.1",
      "http://2130706433",
      "http://192.168.1.1",
      "http://[::1]",
      "https://host.internal.",
      "https://8.8.8.8",
    ]) {
      const fetcher = vi.fn();
      expect(validatePublicUrl(url).ok).toBe(false);
      await expect(fetchPublicPage(url, "text/html", 100, fetcher, pub)).rejects.toThrow();
      expect(fetcher).not.toHaveBeenCalled();
    }
  });
  it("blocks cross-host redirects without contacting the redirect destination", async () => {
    const fetcher = vi.fn(
      async () =>
        new Response(null, { status: 302, headers: { location: "https://other.example.org" } }),
    );
    await expect(
      fetchPublicPage("https://business.example.org", "text/html", 100, fetcher, pub),
    ).rejects.toThrow("outside the allowed site");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("blocks a redirect downgrade from HTTPS", async () => {
    const fetcher = vi.fn(
      async () =>
        new Response(null, { status: 302, headers: { location: "http://business.example.org" } }),
    );
    await expect(
      fetchPublicPage("https://business.example.org", "text/html", 100, fetcher, pub),
    ).rejects.toThrow("outside the allowed site");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("allows a canonical www alias and reads only the exact byte cap", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(null, {
          status: 301,
          headers: { location: "https://www.business.example.org/about" },
        }),
      )
      .mockResolvedValueOnce(new Response("01234567890123456789"));
    expect(
      await fetchPublicPage("https://business.example.org", "text/html", 10, fetcher, pub),
    ).toMatchObject({ url: "https://www.business.example.org/about", body: "0123456789" });
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[0]?.[1]).toMatchObject({
      method: "GET",
      redirect: "manual",
      cache: "no-store",
    });
  });
  it("stops redirect loops after four requests", async () => {
    const fetcher = vi.fn(
      async () => new Response(null, { status: 302, headers: { location: "/next" } }),
    );
    await expect(
      fetchPublicPage("https://business.example.org", "text/html", 100, fetcher, pub),
    ).rejects.toThrow("Too many redirects");
    expect(fetcher).toHaveBeenCalledTimes(4);
  });
  it("refuses unbounded response sizes", async () => {
    const fetcher = vi.fn();
    await expect(
      fetchPublicPage("https://business.example.org", "text/html", 2000001, fetcher, pub),
    ).rejects.toThrow("Invalid response limit");
    expect(fetcher).not.toHaveBeenCalled();
  });
});

describe("DNS address guard", () => {
  const ok = async () => new Response("hi", { status: 200 });
  it.each([
    ["127.0.0.1"],
    ["10.1.2.3"],
    ["169.254.169.254"],
    ["::1"],
    ["fd00::1"],
    ["::ffff:192.168.1.1"],
  ])("refuses a public name resolving to %s", async (ip) => {
    await expect(
      fetchPublicPage("https://business.example.org", "text/html", 100, ok, async () => [
        "93.184.216.34",
        ip,
      ]),
    ).rejects.toThrow(/private network/);
  });
  it("refuses a name without addresses and allows a public one", async () => {
    await expect(
      fetchPublicPage("https://business.example.org", "text/html", 100, ok, async () => []),
    ).rejects.toThrow();
    expect(
      (await fetchPublicPage("https://business.example.org", "text/html", 100, ok, pub)).body,
    ).toBe("hi");
  });
  it("checks the address again after a redirect", async () => {
    let n = 0;
    const redirect = async () =>
      new Response(null, {
        status: 302,
        headers: { location: "https://www.business.example.org/" },
      });
    const flip = async () => (n++ === 0 ? ["93.184.216.34"] : ["10.0.0.5"]);
    await expect(
      fetchPublicPage("https://business.example.org", "text/html", 100, redirect, flip),
    ).rejects.toThrow(/private network/);
  });
});
