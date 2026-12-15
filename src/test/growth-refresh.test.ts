import { describe, expect, it, vi } from "vitest";
import { refreshGrowthJourney } from "@/lib/growth-refresh";
import { invalidatePerformance } from "@/components/performance/data";
describe("connected growth journey refresh", () => {
  it("refreshes the open scoped chain, Today and Nova after recorded mutations", async () => {
    const invalidateQueries = vi.fn().mockResolvedValue(undefined);
    await refreshGrowthJourney({ invalidateQueries }, "org-a", "workspace-a");
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ["growth-chain", "org-a", "workspace-a"],
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ["officer-context", "org-a", "workspace-a"],
    });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ["overview"] });
  });
  it("does not refresh another scope when no workspace is selected", async () => {
    const invalidateQueries = vi.fn();
    await refreshGrowthJourney({ invalidateQueries }, "org-a", undefined);
    expect(invalidateQueries).not.toHaveBeenCalled();
  });
  it("refreshes the connected chain and Nova after a recorded result changes", async () => {
    const invalidateQueries = vi.fn().mockResolvedValue(undefined);
    await invalidatePerformance({ invalidateQueries }, "workspace-a");
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ["performance-measurements", "workspace-a"],
    });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ["growth-chain"] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ["overview"] });
  });
});
