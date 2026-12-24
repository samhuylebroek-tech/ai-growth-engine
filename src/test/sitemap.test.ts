import { describe, expect, it } from "vitest";
import { SITEMAP_PATHS, sitemapXml } from "@/lib/sitemap";
import { canonicalUrl, pageHead } from "@/lib/page-head";

describe("public address", () => {
  it("lists only public pages on the custom domain", () => {
    const xml = sitemapXml();
    for (const path of SITEMAP_PATHS) expect(xml).toContain(`<loc>${canonicalUrl(path)}</loc>`);
    expect(xml).toContain("<loc>https://upnova.be/</loc>");
    expect(xml).not.toMatch(/\/app|\/auth|reset-password|lovable\.app/);
  });

  it("names the custom domain as the preferred address of a page", () => {
    const head = pageHead("Pricing", "Plans", "/pricing/");
    expect(head.links).toEqual([{ rel: "canonical", href: "https://upnova.be/pricing" }]);
    expect(head.meta).toContainEqual({ property: "og:url", content: "https://upnova.be/pricing" });
    expect(pageHead("Sign in", "x")).not.toHaveProperty("links");
  });
});
