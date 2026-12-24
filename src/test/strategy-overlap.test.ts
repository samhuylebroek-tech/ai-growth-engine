import { describe, expect, it } from "vitest";
import { channelOverlaps } from "@/lib/strategy-overlap";

const goals = [
  { id: "g1", title: "More leads", status: "active" },
  { id: "g2", title: "More repeat sales", status: "active" },
  { id: "g3", title: "Old goal", status: "archived" },
];
const plans = [
  { id: "p1", goal_id: "g1", status: "approved" },
  { id: "p2", goal_id: "g2", status: "approved" },
  { id: "p3", goal_id: "g2", status: "draft" },
  { id: "p4", goal_id: "g3", status: "approved" },
];
const init = (plan: string, channel: string | null, title: string) => ({
  plan_version_id: plan,
  channel,
  title,
});

describe("approved plans side by side", () => {
  it("flags a channel that carries initiatives for two active goals", () => {
    const out = channelOverlaps(
      plans,
      [init("p1", "Email", "Welcome series"), init("p2", " email ", "Win-back mails")],
      goals,
    );
    expect(out).toHaveLength(1);
    expect(out[0]?.channel).toBe("Email");
    expect(out[0]?.goals.map((g) => g.title)).toEqual(["More leads", "More repeat sales"]);
  });
  it("ignores drafts, archived goals, empty channels and a channel used by one goal only", () => {
    const out = channelOverlaps(
      plans,
      [
        init("p1", "SEO", "Pillar page"),
        init("p1", "SEO", "Local pages"),
        init("p3", "SEO", "Draft idea"),
        init("p4", "SEO", "Archived work"),
        init("p2", null, "No channel"),
      ],
      goals,
    );
    expect(out).toEqual([]);
  });
});
