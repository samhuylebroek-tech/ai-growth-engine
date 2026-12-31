export type CompetitorClaim = {
  statement: string;
  source_url: string | null;
  observed_at: string;
};

export const COMPETITOR_CLAIMS_LABEL =
  "team-supplied competitor claims; independently unverified; relevance, a source URL or a snapshot reference is not verification";

/** Stored labels and snapshot links are member-controlled, so they never promote a claim to verified evidence. */
export function competitorClaimText(claim: CompetitorClaim): string {
  return `[team-supplied competitor claim; independently unverified] ${claim.statement} (reported source ${claim.source_url?.trim() || "not supplied"}, reported observation date ${claim.observed_at.slice(0, 10)})`;
}
