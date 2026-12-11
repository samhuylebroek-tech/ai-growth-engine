import { createFileRoute } from "@tanstack/react-router";
import { localHead } from "@/lib/page-head";
import { GoalsAndBudget } from "@/components/growth/goals-budget";
import { z } from "zod";
export const Route = createFileRoute("/_authenticated/app/goals")({
  validateSearch: z.object({ analysis: z.string().optional(), goal: z.string().optional() }),
  head: () => localHead("goals"),
  component: GoalsPage,
});
function GoalsPage() {
  const search = Route.useSearch();
  const analysis = z.guid().safeParse(search.analysis);
  const goal = z.guid().safeParse(search.goal);
  return (
    <GoalsAndBudget
      {...(analysis.success ? { analysisMessageId: analysis.data } : {})}
      {...(goal.success ? { focusGoalId: goal.data } : {})}
    />
  );
}
