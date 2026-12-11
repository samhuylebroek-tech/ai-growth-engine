type Submission = { id: string; contact_id: string; created_at: string; message: string };
type Decision = {
  id: string;
  submission_id: string;
  created_at: string;
  decision: "qualified" | "not_fit";
  note: string;
};
type Deal = {
  id: string;
  contact_id: string | null;
  title: string;
  stage: string;
  created_at: string;
};
type Task = { id: string; title: string; status: string; labels: string[]; created_at: string };
export type ContactEvent = {
  id: string;
  at: string;
  kind: "enquiry" | "decision" | "sale" | "task";
  text: string;
  state?: string;
};
/** Recorded source events only: current sale/task status is not reconstructed transition history or proof of contact. */
export function contactEvents(
  contactId: string,
  submissions: readonly Submission[],
  decisions: readonly Decision[],
  deals: readonly Deal[],
  tasks: readonly Task[],
  followups: readonly { submission_id: string; task_id: string }[],
): ContactEvent[] {
  const own = submissions.filter((s) => s.contact_id === contactId);
  const ids = new Set(own.map((s) => s.id));
  const sales = deals.filter((d) => d.contact_id === contactId);
  const saleIds = new Set(sales.map((d) => `crm-deal:${d.id}`));
  const taskIds = new Set(followups.filter((f) => ids.has(f.submission_id)).map((f) => f.task_id));
  const events: ContactEvent[] = [
    ...own.map((s) => ({
      id: `enquiry:${s.id}`,
      at: s.created_at,
      kind: "enquiry" as const,
      text: s.message,
    })),
    ...decisions
      .filter((d) => ids.has(d.submission_id))
      .map((d) => ({
        id: `decision:${d.id}`,
        at: d.created_at,
        kind: "decision" as const,
        text: d.note,
        state: d.decision,
      })),
    ...sales.map((d) => ({
      id: `sale:${d.id}`,
      at: d.created_at,
      kind: "sale" as const,
      text: d.title,
      state: d.stage,
    })),
    ...tasks
      .filter((t) => taskIds.has(t.id) || t.labels.some((l) => saleIds.has(l)))
      .map((t) => ({
        id: `task:${t.id}`,
        at: t.created_at,
        kind: "task" as const,
        text: t.title,
        state: t.status,
      })),
  ];
  return [...new Map(events.map((e) => [e.id, e])).values()].sort(
    (a, b) => b.at.localeCompare(a.at) || a.id.localeCompare(b.id),
  );
}
