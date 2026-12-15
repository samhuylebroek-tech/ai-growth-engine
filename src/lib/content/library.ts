export type ContentFilters = { q: string; channel: string; status: string };
export const EMPTY_CONTENT_FILTERS: ContentFilters = { q: "", channel: "", status: "" };
export function filterContent<
  T extends { title: string; channel: string; status: string; campaign_id: string | null },
>(rows: readonly T[], filters: ContentFilters, campaign?: string) {
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const term = normalize(filters.q.trim().slice(0, 100));
  return rows.filter(
    (a) =>
      (!campaign || a.campaign_id === campaign) &&
      (!filters.channel || a.channel === filters.channel) &&
      (!filters.status || a.status === filters.status) &&
      normalize(a.title).includes(term),
  );
}
export function contentCopy(
  source: {
    title: string;
    draft_body: string;
    channel: string;
    campaign_id: string;
    writing_profile_id: string;
  },
  id: string,
  orgId: string,
  wsId: string,
  suffix: string,
) {
  return {
    id,
    org_id: orgId,
    workspace_id: wsId,
    title: `${source.title} ${suffix}`.slice(0, 200),
    draft_body: source.draft_body,
    channel: source.channel,
    campaign_id: source.campaign_id || null,
    writing_profile_id: source.writing_profile_id || null,
    status: "draft",
    planned_date: null,
  };
}
