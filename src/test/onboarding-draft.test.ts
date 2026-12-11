import { describe, expect, it } from "vitest";
import {
  DraftConflict,
  WorkspaceDraftStore,
  type DraftRecord,
  type DraftPort,
} from "@/lib/onboarding/draft";
// In-memory adapter: tests persistence/CAS rules, not live Cloud permissions or a signed-in browser.
function memory() {
  let row: DraftRecord | null = null;
  const port: DraftPort = {
    read: async () => structuredClone(row),
    write: async (config, previous, next) => {
      if ((row?.updated_at ?? null) !== previous) return false;
      row = { config: structuredClone(config), updated_at: next };
      return true;
    },
  };
  return port;
}
describe("workspace onboarding concepts (internal adapter)", () => {
  it("restores website, offer, audience, region and objectives after reload", async () => {
    const port = memory();
    const first = new WorkspaceDraftStore(port);
    await first.load("profile-a");
    const input = {
      website: "https://example.org",
      offer: "consulting",
      audience: "shops",
      region: "Gent",
      goals: "more enquiries",
    };
    await first.save("profile-a", input);
    expect(await new WorkspaceDraftStore(port).load("profile-a")).toEqual(input);
  });
  it("keeps workspaces separate", async () => {
    const a = new WorkspaceDraftStore(memory());
    const b = new WorkspaceDraftStore(memory());
    await a.load("same");
    await a.save("same", { region: "Gent" });
    expect(await b.load("same")).toBeNull();
  });
  it("does not restore old inputs over newer confirmed knowledge", async () => {
    const port = memory();
    const a = new WorkspaceDraftStore(port);
    await a.load("before");
    await a.save("before", { offer: "old" });
    expect(await new WorkspaceDraftStore(port).load("after")).toBeNull();
  });
  it("refuses another tab's stale write without overwriting its saved input", async () => {
    const port = memory();
    const a = new WorkspaceDraftStore(port);
    const b = new WorkspaceDraftStore(port);
    await a.load("same");
    await b.load("same");
    await a.save("same", { goals: "first" });
    await expect(b.save("same", { goals: "second" })).rejects.toBeInstanceOf(DraftConflict);
    expect(await new WorkspaceDraftStore(port).load("same")).toEqual({ goals: "first" });
  });
  it("serializes rapid edits and retains the latest", async () => {
    const port = memory();
    const a = new WorkspaceDraftStore(port);
    await a.load("base");
    await Promise.all([
      a.save("base", { text: "a" }),
      a.save("base", { text: "ab" }),
      a.save("base", { text: "abc" }),
    ]);
    expect(await new WorkspaceDraftStore(port).load("base")).toEqual({ text: "abc" });
  });
  it("does not write after a failed initial read", async () => {
    let writes = 0;
    const a = new WorkspaceDraftStore({
      read: async () => {
        throw Error("unavailable");
      },
      write: async () => {
        writes++;
        return true;
      },
    });
    await expect(a.load("base")).rejects.toThrow("unavailable");
    await expect(a.save("base", {})).rejects.toThrow("draft_not_loaded");
    expect(writes).toBe(0);
  });
  it("refuses writes after a malformed stored concept", async () => {
    let writes = 0;
    const a = new WorkspaceDraftStore({
      read: async () => ({ config: { version: 99 }, updated_at: "2026-12-10" }),
      write: async () => {
        writes++;
        return true;
      },
    });
    await expect(a.load("base")).rejects.toThrow();
    await expect(a.save("base", {})).rejects.toThrow("draft_not_loaded");
    expect(writes).toBe(0);
  });
  it("rejects oversized concepts", async () => {
    const a = new WorkspaceDraftStore(memory());
    await a.load("base");
    await expect(a.save("base", { text: "x".repeat(100001) })).rejects.toThrow("draft_too_large");
  });
  it("never turns unconfirmed input into a verified fact", async () => {
    const port = memory();
    const a = new WorkspaceDraftStore(port);
    await a.load("base");
    await a.save("base", { facts: [{ key: "Offer", value: "user input", accepted: false }] });
    expect((await port.read())?.config).toEqual({
      version: 1,
      baseline: "base",
      payload: { facts: [{ key: "Offer", value: "user input", accepted: false }] },
    });
  });
});
