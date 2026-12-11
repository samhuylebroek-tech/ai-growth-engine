import type { Area, UnderstandingStatus } from "@/lib/business-understanding";

/** The single customer-facing name of the AI colleague. Internal agent and route names stay unchanged. */
export const NOVA_NAME = "Nova";

const QUESTION_PRIORITY: readonly UnderstandingStatus[] = [
  "conflicting",
  "outdated",
  "missing",
  "estimated",
  "inferred",
];

/** One useful proactive question, never a list of everything the business has not filled in. */
export function nextNovaKnowledgeArea(areas: readonly Area[]): Area | null {
  for (const status of QUESTION_PRIORITY) {
    const area = areas.find((a) => a.status === status);
    if (area) return area;
  }
  return null;
}
