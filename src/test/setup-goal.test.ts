import { describe, expect, it, vi } from "vitest";
import { ensureSetupGoal, setupNumbers, type SetupGoal } from "@/lib/onboarding/goal";

const goal: SetupGoal = {
  id: "a",
  org_id: "org",
  workspace_id: "ws",
  title: "More reservations",
  objective: "other",
  metric: "",
  target: null,
  due_date: null,
  priority: "primary",
};
describe("setup goal persistence (mocked store, not staging E2E)", () => {
  it("reads back a created goal and does not insert again on retry", async () => {
    let saved: SetupGoal | null = null;
    const store = {
      read: async () => saved,
      insert: vi.fn(async (row: SetupGoal) => {
        saved = row;
      }),
    };
    expect(await ensureSetupGoal(goal, store)).toBe("a");
    expect(await ensureSetupGoal(goal, store)).toBe("a");
    expect(store.insert).toHaveBeenCalledTimes(1);
  });
  it("recovers a committed insert after a lost response", async () => {
    let saved: SetupGoal | null = null;
    const store = {
      read: async () => saved,
      insert: vi.fn(async (row: SetupGoal) => {
        saved = row;
        throw new Error("lost response");
      }),
    };
    expect(await ensureSetupGoal(goal, store)).toBe("a");
    expect(store.insert).toHaveBeenCalledTimes(1);
  });
  it("refuses a mismatched business or changed payload", async () => {
    for (const changed of [
      { ...goal, workspace_id: "other" },
      { ...goal, title: "Different" },
    ]) {
      const store = { read: async () => changed, insert: vi.fn() };
      await expect(ensureSetupGoal(goal, store)).rejects.toThrow("setup_goal_changed");
      expect(store.insert).not.toHaveBeenCalled();
    }
  });
  it("does not write when the initial read fails", async () => {
    const store = {
      read: async (): Promise<SetupGoal | null> => {
        throw new Error("unavailable");
      },
      insert: vi.fn(),
    };
    await expect(ensureSetupGoal(goal, store)).rejects.toThrow("unavailable");
    expect(store.insert).not.toHaveBeenCalled();
  });
  it("does not claim success without read-back", async () => {
    await expect(
      ensureSetupGoal(goal, { read: async () => null, insert: async () => {} }),
    ).rejects.toThrow("setup_goal_unconfirmed");
  });
  it("keeps missing amounts unknown and refuses negative or invalid numbers", () => {
    expect(setupNumbers("", "")).toEqual({ monthly: null, goalTarget: null });
    expect(setupNumbers("-1", "10")).toBeNull();
    expect(setupNumbers("100", "NaN")).toBeNull();
    expect(setupNumbers("500", "20")).toEqual({ monthly: 500, goalTarget: 20 });
  });
});
