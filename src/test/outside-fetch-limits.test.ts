import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Every server action that reads caller-chosen outside websites takes a website-check limit first.
const files = ["src/lib/competitor.functions.ts", "src/lib/ai.functions.ts"];
describe("outside website reads are rate limited", () => {
  for (const f of files)
    it(f, () => {
      const src = readFileSync(f, "utf8");
      const limit = src.indexOf('takeLimit(sb, "seo"');
      const fetchAt = Math.min(
        ...["fetchPublic(", "safeFetch(data.url)", "safeFetch(url)"]
          .map((n) => src.indexOf(n, src.indexOf("createServerFn")))
          .filter((i) => i > 0),
      );
      expect(limit).toBeGreaterThan(0);
      expect(limit).toBeLessThan(fetchAt);
    });
});
