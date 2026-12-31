import { z } from "zod";

/** Google sign-in serves two read-only data sources and the Google Ads account (advertising, proposal 0125). */
export const googleConnector = z.enum(["google_analytics", "search_console", "google_ads"]);
export type GoogleConnector = z.infer<typeof googleConnector>;
export type GoogleProperty = { id: string; label: string };
export type GoogleSelection = {
  status: "selection_required";
  connector: GoogleConnector;
  workspaceId: string;
  properties: GoogleProperty[];
};
export const GOOGLE_READ_SCOPES = {
  google_analytics: "https://www.googleapis.com/auth/analytics.readonly",
  search_console: "https://www.googleapis.com/auth/webmasters.readonly",
  google_ads: "https://www.googleapis.com/auth/adwords",
} as const;

/** Only website properties; platform profiles are not website data sources. */
export function websiteProperty(id: string): boolean {
  if (/^sc-domain:[a-z0-9.-]+$/i.test(id)) return true;
  try {
    const u = new URL(id);
    return (
      ["https:", "http:"].includes(u.protocol) && !u.username && !u.password && !u.hash && !u.search
    );
  } catch {
    return false;
  }
}

export function selectedGoogleProperty(
  properties: GoogleProperty[],
  id: string,
): GoogleProperty | null {
  return properties.find((p) => p.id === id) ?? null;
}
