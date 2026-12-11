type Cache = { invalidateQueries: (filter: { queryKey: readonly unknown[] }) => Promise<unknown> };
/** Refresh the same connected journey after planning or execution mutations. */
export async function refreshGrowthJourney(
  cache: Cache,
  orgId: string | undefined,
  workspaceId: string | undefined,
) {
  if (!orgId || !workspaceId) return;
  await Promise.all(
    [
      ["growth-chain", orgId, workspaceId],
      ["overview"],
      ["command-center"],
      ["officer-context", orgId, workspaceId],
    ].map((queryKey) => cache.invalidateQueries({ queryKey })),
  );
}
