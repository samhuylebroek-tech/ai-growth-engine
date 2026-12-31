import { describe, expect, it } from "vitest";
import { prerequisiteContext } from "@/lib/ai/prerequisite-context";

const run = (id: string, task: string, title: string) => ({
  id,
  task_id: task,
  created_at: `2026-12-${id === "old" ? "01" : "09"}T10:00:00Z`,
  output: { title, summary: `${title} summary` },
});

describe("Nova prerequisite context", () => {
  it("selects one accepted result per prerequisite instead of five runs from one predecessor", () => {
    const text = prerequisiteContext(
      ["a", "b"],
      [
        run("a3", "a", "A latest"),
        run("a2", "a", "A older"),
        run("a1", "a", "A oldest"),
        run("b1", "b", "B accepted"),
      ],
      [
        { task_run_id: "a3", decision: "accepted", note: null, corrections: null },
        { task_run_id: "b1", decision: "accepted", note: null, corrections: null },
      ],
    );
    expect(text).toContain("A latest summary");
    expect(text).toContain("B accepted summary");
    expect(text).not.toContain("A older summary");
  });

  it("uses human corrections and excludes rejected or unreviewed results", () => {
    const text = prerequisiteContext(
      ["a", "b", "c"],
      [run("a1", "a", "A"), run("b1", "b", "B"), run("c1", "c", "C")],
      [
        {
          task_run_id: "a1",
          decision: "accepted_with_corrections",
          note: "Use the correction",
          corrections: { summary: "Corrected A" },
        },
        { task_run_id: "b1", decision: "rejected", note: null, corrections: null },
      ],
    );
    expect(text).toContain("Corrected A");
    expect(text).toContain("Use the correction");
    expect(text).toContain("b: the latest result was rejected");
    expect(text).toContain("c: the latest result is not reviewed");
    expect(text).not.toContain("B summary");
    expect(text).not.toContain("C summary");
  });
});
