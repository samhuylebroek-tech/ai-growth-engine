import { describe, expect, it } from "vitest";
import { contactEvents } from "@/lib/crm-history";
describe("recorded contact history", () => {
  it("uses exact contact/submission/deal identities, without inventing transitions or completed contact", () => {
    const submissions = [
      { id: "s", contact_id: "c", created_at: "2026-12-01", message: "Enquiry" },
      { id: "other", contact_id: "x", created_at: "2026-12-01", message: "Other contact" },
    ];
    const decisions = [
      {
        id: "d",
        submission_id: "s",
        created_at: "2026-12-02",
        decision: "qualified" as const,
        note: "Reviewed",
      },
      {
        id: "foreign",
        submission_id: "other",
        created_at: "2026-12-02",
        decision: "not_fit" as const,
        note: "Private",
      },
    ];
    const deals = [
      { id: "sale", contact_id: "c", created_at: "2026-12-03", title: "Sale", stage: "won" },
    ];
    const task = {
      id: "task",
      created_at: "2026-12-04",
      title: "Follow-up",
      status: "done",
      labels: ["crm-deal:sale"],
    };
    const result = contactEvents(
      "c",
      submissions,
      decisions,
      deals,
      [task, task, { ...task, id: "unrelated", labels: [] }],
      [{ submission_id: "s", task_id: "task" }],
    );
    expect(result.map((e) => e.id)).toEqual(["task:task", "sale:sale", "decision:d", "enquiry:s"]);
    expect(result.find((e) => e.kind === "task")?.state).toBe("done");
    expect(result).toHaveLength(4); // no invented completion/transition event, no other contact
  });
  it("includes an explicitly linked lead task even without a deal and ignores unrelated followups", () => {
    const submission = { id: "s", contact_id: "c", created_at: "2026-12-01", message: "Hello" };
    const task = {
      id: "t",
      title: "Prepared",
      status: "todo",
      labels: [],
      created_at: "2026-12-02",
    };
    expect(
      contactEvents("c", [submission], [], [], [task], [{ submission_id: "s", task_id: "t" }]).map(
        (e) => e.kind,
      ),
    ).toEqual(["task", "enquiry"]);
    expect(
      contactEvents("c", [submission], [], [], [task], [{ submission_id: "other", task_id: "t" }]),
    ).toHaveLength(1);
  });
});
