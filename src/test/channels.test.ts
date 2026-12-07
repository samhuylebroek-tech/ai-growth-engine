import { describe, expect, it } from "vitest";
import { CHANNELS, CHANNEL_GROUPS, channelState } from "@/lib/integrations/channels";
import { providerByKey } from "@/lib/integrations/catalog";

describe("channel catalogue", () => {
  it("has unique keys and every group filled", () => {
    expect(new Set(CHANNELS.map((c) => c.key)).size).toBe(CHANNELS.length);
    for (const g of CHANNEL_GROUPS) expect(CHANNELS.some((c) => c.group === g)).toBe(true);
  });
  it("only offers test mode for simulated providers that exist", () => {
    for (const c of CHANNELS.filter((x) => x.sim))
      expect(providerByKey(c.sim!)?.simulated).toBe(true);
  });
  it("is connected only with a stored live connection", () => {
    const ga = CHANNELS.find((c) => c.key === "google_analytics")!;
    const reddit = CHANNELS.find((c) => c.key === "reddit_ads")!;
    expect(channelState(ga, new Set(), new Set())).toBe("test");
    expect(channelState(ga, new Set(["google_analytics"]), new Set())).toBe("connected");
    expect(channelState(reddit, new Set(), new Set())).toBe("open");
    expect(channelState(reddit, new Set(), new Set(["reddit_ads"]))).toBe("requested");
  });
});
