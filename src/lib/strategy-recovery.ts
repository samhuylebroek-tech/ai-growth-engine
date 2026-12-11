import { z } from "zod";
import { parseStrategy, type Strategy } from "@/lib/growth-strategy";

export type PaidStrategyRequest = {
  request_key: string;
  reply: string | null;
  input: unknown;
};

/** A current user choice wins; otherwise recover newer paid work before opening an older saved strategy. */
export function preferredStrategySource(
  hasCurrent: boolean,
  hasRecovered: boolean,
  hasSaved: boolean,
): "current" | "recovered" | "saved" | null {
  if (hasCurrent) return "current";
  if (hasRecovered) return "recovered";
  return hasSaved ? "saved" : null;
}

const inputSchema = z.object({
  goalId: z.guid(),
  horizonWeeks: z.number().int().min(2).max(26),
});

/** Reopen an already paid strategy without inference; saving still uses its original request key. */
export function recoverPaidStrategy(
  requests: readonly PaidStrategyRequest[],
  goalId: string,
  savedRequestKeys: ReadonlySet<string>,
): { strategy: Strategy; key: string } | null {
  for (const row of requests) {
    if (savedRequestKeys.has(row.request_key) || !row.reply) continue;
    const input = inputSchema.safeParse(row.input);
    if (!input.success || input.data.goalId !== goalId) continue;
    try {
      return { strategy: parseStrategy(row.reply, input.data.horizonWeeks), key: row.request_key };
    } catch {
      // Another screen can still download the raw paid answer; do not replay it here.
    }
  }
  return null;
}
