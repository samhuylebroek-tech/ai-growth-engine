import { describe, expect, it } from "vitest";
import { contentCopy, filterContent } from "@/lib/content/library";
describe("editorial library rules", () => {
  it("combines campaign, accent-insensitive search, channel and lifecycle status", () => {
    const base = { title: "Été menu", channel: "email", status: "draft", campaign_id: "a" };
    const rows = [
      base,
      { ...base, channel: "blog" },
      { ...base, status: "archived" },
      { ...base, campaign_id: "b" },
      { ...base, title: "Other" },
    ];
    expect(filterContent(rows, { q: "ete", channel: "email", status: "draft" }, "a")).toEqual([
      base,
    ]);
  });
  it("copies only chosen fields into a new unapproved, unplanned draft", () => {
    const source = {
      title: "Menu",
      draft_body: "Text",
      channel: "email",
      campaign_id: "a",
      writing_profile_id: "p",
      status: "in_review",
      planned_date: "2026-12-12",
      approved: true,
    };
    expect(contentCopy(source, "new", "org", "ws", "(copy)")).toEqual({
      id: "new",
      org_id: "org",
      workspace_id: "ws",
      title: "Menu (copy)",
      draft_body: "Text",
      channel: "email",
      campaign_id: "a",
      writing_profile_id: "p",
      status: "draft",
      planned_date: null,
    });
  });
});
