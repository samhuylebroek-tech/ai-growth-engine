import { getCookie, setCookie, deleteCookie } from "@tanstack/react-start/server";
import {
  googleAccessToken,
  listGoogleProperties,
  verifyGoogleProperty,
  ProviderError,
  type Fetch,
} from "./providers";
import { GOOGLE_READ_SCOPES, type GoogleSelection } from "./google-properties";
import { openPendingGoogle, sealPendingGoogle, type PendingGoogle } from "./google-pending.server";
import { allowedRedirectOrigin } from "./oauth";

export const GOOGLE_PENDING_COOKIE = "upnova_google_selection";
export function readGoogleConfig() {
  const id = process.env["GOOGLE_OAUTH_CLIENT_ID"],
    secret = process.env["GOOGLE_OAUTH_CLIENT_SECRET"],
    state = process.env["INTEGRATIONS_STATE_SECRET"],
    origins = process.env["APP_PUBLIC_ORIGINS"];
  return id && secret && state && state.length >= 32 && origins
    ? { id, secret, state, origins }
    : null;
}
export type GoogleConfig = NonNullable<ReturnType<typeof readGoogleConfig>>;
/** Upnova's Google Ads developer token; absent until Google approves it, and then Google Ads cannot be linked. */
export function readGoogleAdsSettings() {
  const developerToken = process.env["GOOGLE_ADS_DEVELOPER_TOKEN"];
  return developerToken
    ? { developerToken, version: process.env["GOOGLE_ADS_API_VERSION"] || "v26" }
    : undefined;
}
export function googleCookieOptions(origin: string) {
  const secure = origin.startsWith("https://");
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? ("none" as const) : ("lax" as const),
    path: "/",
    maxAge: 600,
  };
}
export async function retainGoogleSelection(config: GoogleConfig, pending: PendingGoogle) {
  setCookie(
    GOOGLE_PENDING_COOKIE,
    await sealPendingGoogle(config.state, pending),
    googleCookieOptions(pending.state.r),
  );
}
export async function readGoogleSelection(config: GoogleConfig, userId: string) {
  const pending = await openPendingGoogle(config.state, getCookie(GOOGLE_PENDING_COOKIE), userId);
  return pending && allowedRedirectOrigin(pending.state.r, config.origins) ? pending : null;
}
export function clearGoogleSelectionCookie() {
  deleteCookie(GOOGLE_PENDING_COOKIE, { path: "/" });
}

/** Provider tokens only enter this helper on the server; only property IDs and labels leave it. */
export async function googleSelection(
  f: Fetch,
  accessToken: string,
  pending: PendingGoogle,
): Promise<GoogleSelection> {
  if (!pending.scopes.includes(GOOGLE_READ_SCOPES[pending.state.c]))
    throw new ProviderError(
      "insufficient_scope",
      "Google did not grant the required read-only permission.",
    );
  const properties = await listGoogleProperties(
    f,
    accessToken,
    pending.state.c,
    readGoogleAdsSettings(),
  );
  return {
    status: "selection_required",
    connector: pending.state.c,
    workspaceId: pending.state.w,
    properties,
  };
}

/** Selection is revalidated immediately before saving, so client-supplied IDs cannot broaden access. */
export async function saveSelectedGoogleProperty(
  f: Fetch,
  config: GoogleConfig,
  pending: PendingGoogle,
  property: string,
  save: (
    secret: string,
    config: { property_id: string } | { site_url: string } | { customer_id: string },
  ) => Promise<{ status: string }>,
) {
  if (!pending.scopes.includes(GOOGLE_READ_SCOPES[pending.state.c]))
    throw new ProviderError(
      "insufficient_scope",
      "Google did not grant the required read-only permission.",
    );
  const token = await googleAccessToken(f, pending.refreshToken, config.id, config.secret);
  await verifyGoogleProperty(f, token, pending.state.c, property, readGoogleAdsSettings());
  return save(
    JSON.stringify({ refresh_token: pending.refreshToken }),
    pending.state.c === "google_analytics"
      ? { property_id: property }
      : pending.state.c === "google_ads"
        ? { customer_id: property }
        : { site_url: property },
  );
}
