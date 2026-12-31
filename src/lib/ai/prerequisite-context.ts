export type PrerequisiteRun = {
  id: string;
  task_id: string;
  created_at: string;
  output: unknown;
};
export type PrerequisiteDecision = {
  task_run_id: string;
  decision: string;
  note: string | null;
  corrections: unknown;
};

/** One latest result per prerequisite; rejected or unreviewed work is never presented as accepted input. */
export function prerequisiteContext(
  dependencyIds: readonly string[],
  runsNewestFirst: readonly PrerequisiteRun[],
  decisions: readonly PrerequisiteDecision[],
  truncated = false,
): string {
  const decisionByRun = new Map(decisions.map((d) => [d.task_run_id, d]));
  const lines = dependencyIds.map((taskId) => {
    const run = runsNewestFirst.find((r) => r.task_id === taskId);
    if (!run) return `- Prerequisite ${taskId}: no completed result is available.`;
    const decision = decisionByRun.get(run.id);
    if (!decision)
      return `- Prerequisite ${taskId}: the latest result is not reviewed; it is not accepted input.`;
    if (!["accepted", "accepted_with_corrections"].includes(decision.decision))
      return `- Prerequisite ${taskId}: the latest result was ${decision.decision}; it is not accepted input.`;
    const output = run.output as { title?: string; summary?: string; markdown?: string } | null;
    const correction =
      decision.decision === "accepted_with_corrections"
        ? ` Human corrections: ${JSON.stringify(decision.corrections).slice(0, 1200)}`
        : "";
    const note = decision.note ? ` Reviewer note: ${decision.note.slice(0, 400)}` : "";
    return `- ${output?.title ?? "Accepted prerequisite result"}: ${(output?.summary ?? output?.markdown ?? "").slice(0, 1200)}${correction}${note}`;
  });
  if (truncated)
    lines.push("- Prerequisite context was truncated; missing results are not assumed complete.");
  return lines.join("\n");
}
