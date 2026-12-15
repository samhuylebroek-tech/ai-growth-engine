import { describe, expect, it } from "vitest";
import {
  barPosition,
  buildTimeline,
  decodePlatform,
  encodeTitle,
  platformChannel,
} from "@/lib/campaign-timeline";

describe("campaign timeline", () => {
  it("keeps every platform inside the database's allowed channels", () => {
    expect(platformChannel("reddit")).toBe("social");
    expect(platformChannel("meta_ads")).toBe("ad");
    expect(platformChannel("linkedin")).toBe("linkedin");
  });
  it("round-trips the platform through the title", () => {
    const t = encodeTitle("reddit", "Vraag aan de buurt");
    expect(t).toBe("Reddit · Vraag aan de buurt");
    expect(decodePlatform(t, "social")).toEqual({
      platform: "reddit",
      title: "Vraag aan de buurt",
    });
    expect(decodePlatform("Nieuwsbrief", "email").platform).toBe("email");
  });
  it("numbers days from the campaign start and keeps undated items apart", () => {
    const r = buildTimeline(
      [
        {
          kind: "content",
          id: "a",
          title: "LinkedIn post",
          channel: "linkedin",
          date: "2026-12-03",
          status: "draft",
        },
        { kind: "task", id: "b", title: "Foto's maken", date: "2026-12-01", status: "todo" },
        {
          kind: "content",
          id: "c",
          title: "Zonder datum",
          channel: "email",
          date: null,
          status: "draft",
        },
      ],
      "2026-12-01",
      "2026-12-14",
    );
    expect(r.planned.map((i) => [i.id, i.day])).toEqual([
      ["b", 1],
      ["a", 3],
    ]);
    expect(r.unplanned.map((i) => i.id)).toEqual(["c"]);
    expect(r.length).toBe(14);
  });
  it("clamps bar positions to the campaign period", () => {
    expect(barPosition(1, 14)).toBe(0);
    expect(barPosition(14, 14)).toBe(100);
    expect(barPosition(20, 14)).toBe(100);
  });
});
