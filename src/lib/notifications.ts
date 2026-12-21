import type { Signal, SignalDestination } from "@/lib/signals";
import { readableRunSummary } from "@/lib/command-center";
import type { Task } from "@/lib/execution";
export type NoticeKind =
  | "task_overdue"
  | "task_today"
  | "approval"
  | "run_failed"
  | "run_done"
  | "document_failed"
  | "connection_failed"
  | "signal";
/** `title`/`detail` are English fallbacks; screens translate from `kind`, `subject` (agent or connector key),
 * `date` and `text` (the run's own readable summary or error), so every language shows the same notice. */
export type Notice = {
  id: string;
  kind: NoticeKind;
  subject?: string;
  date?: string;
  text?: string;
  title: string;
  detail: string;
  severity: "urgent" | "attention" | "info";
  time: string;
  to:
    | "/app/tasks"
    | "/app/approvals"
    | "/app/activity"
    | "/app/documents"
    | "/app/integrations"
    | SignalDestination;
};

/**
 * Urgent business warnings (budget over plan, goal behind, stalled work…) as notices, from the same rule-based
 * signals Home shows. The id carries the signal's own id, so a warning marked as read returns only when the
 * underlying record changes. `subject` is the signal code; the screen translates it.
 */
export function signalNotices(signals: Signal[]): Notice[] {
  return signals
    .filter((s) => s.urgency === "high")
    .map((s) => ({
      id: `signal:${s.id}`,
      kind: "signal" as const,
      subject: s.code,
      title: s.code,
      detail: "",
      severity: s.impact === "high" ? ("urgent" as const) : ("attention" as const),
      time: "",
      to: s.to,
    }));
}
type Run = {
  id: string;
  agent_key: string;
  status: string;
  created_at: string;
  finished_at: string | null;
  summary: string | null;
  error: string | null;
};
type Decision = { id: string; title: string; status: string; created_at: string };
type Document = { id: string; name: string; status: string; created_at: string };
type Connection = { id: string; connector_key: string; status: string };
export function notificationPreferenceKey(userId: string, orgId: string, workspaceId: string) {
  return `age.notifications.v1:${userId}:${orgId}:${workspaceId}`;
}
export function buildNotifications(
  data: {
    tasks: Task[];
    approvals: Decision[];
    runs: Run[];
    documents: Document[];
    connections: Connection[];
  },
  today: string,
): Notice[] {
  const notices: Notice[] = [];
  for (const task of data.tasks) {
    if (["done", "cancelled"].includes(task.status) || !task.due_date) continue;
    if (task.due_date <= today)
      notices.push({
        id: `task:${task.id}:${task.due_date}:${task.status}`,
        kind: task.due_date < today ? "task_overdue" : "task_today",
        date: task.due_date,
        title: task.title,
        detail: task.due_date < today ? `Overdue · ${task.due_date}` : "Due today",
        severity: task.due_date < today ? "urgent" : "attention",
        time: task.updated_at,
        to: "/app/tasks",
      });
  }
  for (const approval of data.approvals)
    if (approval.status === "pending")
      notices.push({
        id: `approval:${approval.id}`,
        kind: "approval",
        title: approval.title,
        detail: "Decision awaiting review",
        severity: "attention",
        time: approval.created_at,
        to: "/app/approvals",
      });
  for (const run of data.runs)
    if (["failed", "succeeded"].includes(run.status))
      notices.push({
        id: `run:${run.id}:${run.status}`,
        kind: run.status === "failed" ? "run_failed" : "run_done",
        subject: run.agent_key,
        ...((run.error ?? readableRunSummary(run.summary))
          ? { text: (run.error ?? readableRunSummary(run.summary)) as string }
          : {}),
        title: `${run.agent_key.replace(/_/g, " ")} · ${run.status === "failed" ? "failed" : "completed"}`,
        detail: run.error ?? readableRunSummary(run.summary) ?? "AI assignment",
        severity: run.status === "failed" ? "urgent" : "info",
        time: run.finished_at ?? run.created_at,
        to: "/app/activity",
      });
  for (const doc of data.documents)
    if (doc.status === "failed")
      notices.push({
        id: `document:${doc.id}:${doc.status}`,
        kind: "document_failed",
        title: doc.name,
        detail: "Document processing failed",
        severity: "urgent",
        time: doc.created_at,
        to: "/app/documents",
      });
  for (const connection of data.connections)
    if (["error", "failed", "expired"].includes(connection.status))
      notices.push({
        id: `connection:${connection.id}:${connection.status}`,
        kind: "connection_failed",
        subject: connection.connector_key,
        text: connection.status,
        title: connection.connector_key.replace(/_/g, " "),
        detail: `Connection ${connection.status}`,
        severity: "urgent",
        time: "",
        to: "/app/integrations",
      });
  const rank = { urgent: 0, attention: 1, info: 2 };
  return [...new Map(notices.map((n) => [n.id, n])).values()].sort(
    (a, b) =>
      rank[a.severity] - rank[b.severity] ||
      b.time.localeCompare(a.time) ||
      a.id.localeCompare(b.id),
  );
}
