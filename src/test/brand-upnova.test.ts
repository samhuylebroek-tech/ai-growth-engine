import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { BRAND, FROZEN_IDENTIFIERS } from "@/lib/brand";
import { SUPPORT_EMAIL } from "@/lib/legal";
import { checkoutIdempotencyKey } from "@/lib/billing-request";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? files(path) : [path];
  });

describe("Upnova visible identity", () => {
  it("uses the approved name, domain and desired contact without claiming mail delivery", () => {
    expect(BRAND.name).toBe("Upnova");
    expect(BRAND.domain).toBe("upnova.be");
    expect(BRAND.email.noreply).toBe("noreply@upnova.be");
    expect(BRAND.email.support).toBe("support@upnova.be");
    expect(SUPPORT_EMAIL).toBe("info@upnova.be");
  });

  it("removes superseded visible product names from application and browser files", () => {
    const oldNames = [
      ["AI", "Growth", "Engine"].join(" "),
      ["AI", "Growth", "OS"].join(" "),
      ["AI", "Growth", "System"].join(" "),
      ["Growth", "ly"].join(""),
      ["growthly", "be"].join("."),
      ["info@mona", "be"].join("."),
    ];
    const paths = [...files("src"), ...files("public"), "README.md"];
    const leftovers = paths.flatMap((path) => {
      const text = readFileSync(path, "utf8");
      return oldNames.some((name) => text.includes(name)) ? [path] : [];
    });
    expect(leftovers).toEqual([]);
  });

  it("renames the installable app and offline page", () => {
    const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8")) as {
      name: string;
      short_name: string;
    };
    expect(manifest.name).toBe("Upnova");
    expect(manifest.short_name).toBe("Upnova");
    expect(readFileSync("public/offline.html", "utf8")).toContain(
      "<title>Offline — Upnova</title>",
    );
  });
});

describe("technical identity remains frozen", () => {
  it("keeps the checkout prefix that deduplicates retries", () => {
    expect(FROZEN_IDENTIFIERS).toContain("ai-growth:checkout:");
    expect(checkoutIdempotencyKey("sandbox", "org", "request", "session")).toBe(
      "ai-growth:checkout:sandbox:org:request:session",
    );
  });

  it("keeps the export format and internal repository", () => {
    expect(FROZEN_IDENTIFIERS).toContain("ai-growth-engine-personal-export-v1");
    expect(FROZEN_IDENTIFIERS).toContain("samhuylebroek-tech/ai-growth-engine");
    expect(readFileSync("src/lib/privacy.functions.ts", "utf8")).toContain(
      'format: "ai-growth-engine-personal-export-v1"',
    );
    expect(readFileSync("scripts/ci/github-status.ts", "utf8")).toContain(
      'const REPO = "samhuylebroek-tech/ai-growth-engine"',
    );
  });
});

import { describe as d2, it as i2, expect as e2 } from "vitest";
import { readFileSync as rf, readdirSync as rd } from "node:fs";
d2("retired provider name", () => {
  i2("never shows Mona in interface text or legal provider", () => {
    const files = [
      "src/lib/legal.ts",
      ...rd("src/lib/i18n/areas").map((f) => `src/lib/i18n/areas/${f}`),
    ];
    for (const f of files) e2(rf(f, "utf8")).not.toMatch(/\bMona\b/);
  });
});
