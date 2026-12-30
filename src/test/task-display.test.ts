import { describe, expect, it } from "vitest";
import { translate, type MessageKey } from "@/lib/i18n/messages";
import { dashboardTasks, taskDisplayTitle } from "@/lib/task-display";

const text = (locale: "nl" | "fr") => (key: MessageKey, values?: Record<string, string | number>) =>
  translate(locale, key, values);
describe("system task display language", () => {
  it("shows a legacy checker title in Dutch without changing the stored task", () => {
    const task = { title: "SEO: Page has no title.", labels: ["seo", "title_missing"] };
    expect(taskDisplayTitle(task, text("nl"))).toBe(
      `SEO: ${translate("nl", "marketing.seo.c.title_missing")}`,
    );
    expect(task.title).toBe("SEO: Page has no title.");
  });
  it("preserves numeric findings and supports a switch from Dutch to French", () => {
    const task = {
      title: `SEO: ${translate("nl", "marketing.seo.c.title_long", { n: "82" })}`,
      labels: ["seo", "title_long"],
    };
    expect(taskDisplayTitle(task, text("fr"))).toBe(
      `SEO: ${translate("fr", "marketing.seo.c.title_long", { n: "82" })}`,
    );
  });
  it("leaves customer-written and unlabelled tasks exactly as saved", () => {
    expect(taskDisplayTitle({ title: "SEO: Page has no title." }, text("nl"))).toBe(
      "SEO: Page has no title.",
    );
    expect(
      taskDisplayTitle(
        { title: "SEO: Fix our landing page tomorrow", labels: ["seo", "title_missing"] },
        text("nl"),
      ),
    ).toBe("SEO: Fix our landing page tomorrow");
  });
});

describe("daily dashboard tasks", () => {
  it("keeps undated open work visible and excludes finished or cancelled tasks", () => {
    const rows = [
      { id: "undated", status: "todo", due_date: null },
      { id: "done", status: "done", due_date: null },
      { id: "cancelled", status: "cancelled", due_date: null },
      { id: "review", status: "review", due_date: null },
    ];
    expect(dashboardTasks(rows).map((t) => t.id)).toEqual(["review", "undated"]);
    expect(rows.map((t) => t.id)).toEqual(["undated", "done", "cancelled", "review"]);
  });
  it("puts the earliest deadline first, with undated tasks last and stable ties", () => {
    const task = (id: string, due_date: string | null) => ({ id, due_date, status: "todo" });
    expect(
      dashboardTasks([
        task("undated", null),
        task("future", "2027-01-10"),
        task("b", "2026-12-30"),
        task("overdue", "2026-12-20"),
        task("a", "2026-12-30"),
      ]).map((t) => t.id),
    ).toEqual(["overdue", "a", "b", "future", "undated"]);
  });
});
