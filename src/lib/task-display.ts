import { MESSAGES, translate, type MessageKey } from "@/lib/i18n/messages";

type Text = (key: MessageKey, values?: Record<string, string | number>) => string;

/** Only exact, labelled checker-generated titles are translated; private free text is never rewritten. */
export function taskDisplayTitle(task: { title: string; labels?: string[] }, t: Text): string {
  if (!task.labels?.includes("seo") || !task.title.startsWith("SEO: ")) return task.title;
  const code = task.labels.find((label) => `marketing.seo.c.${label}` in MESSAGES.en);
  if (!code) return task.title;
  const key = `marketing.seo.c.${code}` as MessageKey;
  const message = task.title.slice(5);
  const n = /\d+/.exec(message)?.[0] ?? "";
  const p =
    code === "title_duplicate"
      ? (/https?:\/\/\S+/.exec(message)?.[0]?.replace(/\.$/, "") ?? "")
      : "";
  const values = { n, p };
  const matches = (["en", "nl", "fr"] as const).some(
    (locale) => translate(locale, key, values) === message,
  );
  const originalAlt = code === "img_alt" && /^\d+ image\(s\) have no alt text\.$/.test(message);
  return matches || originalAlt ? `SEO: ${t(key, values)}` : task.title;
}

/** Daily dashboard: keep undated work visible, with the earliest deadlines first. */
export function dashboardTasks<T extends { id: string; status: string; due_date: string | null }>(
  tasks: readonly T[],
): T[] {
  return tasks
    .filter((task) => !["done", "cancelled"].includes(task.status))
    .sort(
      (a, b) =>
        (a.due_date ?? "9999-12-31").localeCompare(b.due_date ?? "9999-12-31") ||
        a.id.localeCompare(b.id),
    );
}
