// Campaign timeline (pure): which piece of content or task happens on which day of a campaign.
// The database knows six content channels; the platform a piece is meant for (Instagram, Reddit, Meta ads…)
// is kept as a readable title prefix, so no schema change is needed and the title stays meaningful on its own.

export const PLATFORMS = [
  "linkedin",
  "instagram",
  "facebook",
  "meta_ads",
  "google_ads",
  "reddit",
  "tiktok",
  "email",
  "blog",
  "website",
] as const;
export type Platform = (typeof PLATFORMS)[number];

const PREFIX: Record<Platform, string | null> = {
  linkedin: null,
  instagram: "Instagram",
  facebook: "Facebook",
  meta_ads: "Meta Ads",
  google_ads: "Google Ads",
  reddit: "Reddit",
  tiktok: "TikTok",
  email: null,
  blog: null,
  website: null,
};

/** The stored content channel for a platform (must stay inside the database's allowed channels). */
export function platformChannel(
  p: Platform,
): "linkedin" | "social" | "ad" | "email" | "blog" | "website" {
  if (p === "linkedin" || p === "email" || p === "blog" || p === "website") return p;
  if (p === "meta_ads" || p === "google_ads") return "ad";
  return "social";
}

export function encodeTitle(p: Platform, title: string): string {
  const clean = title.trim();
  const prefix = PREFIX[p];
  return (prefix ? `${prefix} · ${clean}` : clean).slice(0, 200);
}

/** Reads the platform back from a stored piece; falls back to the channel's usual platform. */
export function decodePlatform(
  title: string,
  channel: string,
): { platform: Platform; title: string } {
  for (const p of PLATFORMS) {
    const prefix = PREFIX[p];
    if (prefix && title.startsWith(`${prefix} · `))
      return { platform: p, title: title.slice(prefix.length + 3) };
  }
  const byChannel: Record<string, Platform> = {
    linkedin: "linkedin",
    email: "email",
    blog: "blog",
    website: "website",
    social: "instagram",
    ad: "meta_ads",
  };
  return { platform: byChannel[channel] ?? "blog", title };
}

export type TimelineInput = {
  kind: "content" | "task";
  id: string;
  title: string;
  channel?: string;
  date: string | null;
  status: string;
};
export type TimelineItem = TimelineInput & {
  platform: Platform | null;
  label: string;
  day: number | null;
};

const dayMs = 86_400_000;
const toDay = (d: string) => Math.floor(Date.parse(`${d.slice(0, 10)}T00:00:00Z`) / dayMs);

/**
 * Orders items by date and numbers each by its campaign day (day 1 = campaign start, or the earliest
 * planned item when the campaign has no start). Items without a date are returned separately.
 */
export function buildTimeline(
  items: readonly TimelineInput[],
  start: string | null,
  end: string | null,
) {
  const decorated = items.map((i) => {
    const d = i.kind === "content" ? decodePlatform(i.title, i.channel ?? "") : null;
    return { ...i, platform: d?.platform ?? null, label: d?.title ?? i.title };
  });
  const dated = decorated.filter((i) => i.date);
  const days = dated.map((i) => toDay(i.date!));
  const first = start ? toDay(start) : days.length ? Math.min(...days) : null;
  const last = end ? toDay(end) : days.length ? Math.max(...days) : first;
  const planned: TimelineItem[] = dated
    .map((i) => ({ ...i, day: first === null ? null : toDay(i.date!) - first + 1 }))
    .sort((a, b) => a.date!.localeCompare(b.date!) || a.label.localeCompare(b.label));
  const unplanned: TimelineItem[] = decorated
    .filter((i) => !i.date)
    .map((i) => ({ ...i, day: null }));
  const length = first !== null && last !== null ? Math.max(1, last - first + 1) : 0;
  return { planned, unplanned, length, firstDay: first };
}

/** Position on the bar, 0–100 %, clamped so items outside the campaign period stay visible at the edge. */
export function barPosition(day: number | null, length: number): number {
  if (day === null || length <= 1) return 0;
  return Math.min(100, Math.max(0, ((day - 1) / (length - 1)) * 100));
}
