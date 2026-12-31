import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SERVER_MESSAGES, translateServerMessage } from "@/lib/i18n/server-messages";

const dir = join(process.cwd(), "src/lib");
const thrown = new Set<string>();
for (const file of readdirSync(dir).filter((f) => f.endsWith(".functions.ts"))) {
  const source = readFileSync(join(dir, file), "utf8");
  for (const m of source.matchAll(/throw new Error\(\s*"((?:[^"\\]|\\.)*)"/g)) thrown.add(m[1]!);
  // Refusals returned as `{ ok: false, error: "…" }` reach the screen the same way as thrown ones.
  for (const m of source.matchAll(/\berror:\s*"((?:[^"\\]|\\.)*)"/g)) thrown.add(m[1]!);
}
// Internal codes: the calling screen maps these to its own translated sentence.
const isCode = (s: string) => /^[a-z]+([_:][a-z_]+)*$/.test(s);

describe("server sentences in every language", () => {
  it("every sentence a server function can return has a Dutch and a French version", () => {
    const missing = [...thrown].filter((s) => !isCode(s) && !SERVER_MESSAGES[s]);
    expect(missing).toEqual([]);
  });
  it("no translation is empty or left in English", () => {
    for (const [en, [nl, fr]] of Object.entries(SERVER_MESSAGES)) {
      expect(nl.length).toBeGreaterThan(3);
      expect(fr.length).toBeGreaterThan(3);
      expect(nl).not.toBe(en);
      expect(fr).not.toBe(en);
    }
  });
  it("translates for Dutch and French readers and leaves English and unknown text alone", () => {
    const en = "Your trial has ended. Choose a plan to continue.";
    expect(translateServerMessage(en, "nl")).toBe(
      "Je proefperiode is afgelopen. Kies een abonnement om verder te gaan.",
    );
    expect(translateServerMessage(en, "fr")).toContain("essai");
    expect(translateServerMessage(en, "en")).toBeNull();
    expect(translateServerMessage("some database detail", "nl")).toBeNull();
  });
});
