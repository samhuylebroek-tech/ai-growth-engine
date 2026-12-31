// How long one authenticator confirmation counts. Mirrors the database (migration 0119): 2,592,000 s in
// session_mfa_verified() and mfa_satisfied(). Owner decision: the code is asked at sign-in and again after 30 days,
// for customers and the control center alike. The database enforces; this decides when to ask.
export const MFA_MAX_AGE_S = 30 * 24 * 60 * 60;
export const OWNER_MFA_MAX_AGE_S = MFA_MAX_AGE_S;

/** True when the session of these claims was confirmed with a second step at this sign-in. */
export function sessionHasSecondStep(claims: unknown): boolean {
  return typeof claims === "object" && claims !== null && (claims as Claims).aal === "aal2";
}

type Claims = { aal?: unknown; amr?: unknown };

/** Unix time (seconds) of the latest authenticator confirmation in verified token claims, or null. */
export function totpVerifiedAt(claims: unknown): number | null {
  if (typeof claims !== "object" || claims === null) return null;
  const amr = (claims as Claims).amr;
  if (!Array.isArray(amr)) return null;
  let latest: number | null = null;
  for (const entry of amr) {
    if (typeof entry !== "object" || entry === null) continue;
    const e = entry as { method?: unknown; timestamp?: unknown };
    if (e.method !== "totp" || typeof e.timestamp !== "number" || !Number.isFinite(e.timestamp))
      continue;
    if (latest === null || e.timestamp > latest) latest = e.timestamp;
  }
  return latest;
}

/** True only for a second-factor session whose authenticator confirmation is at most maxAgeSeconds old. */
export function mfaFresh(claims: unknown, maxAgeSeconds: number, nowSeconds: number): boolean {
  if (typeof claims !== "object" || claims === null || (claims as Claims).aal !== "aal2")
    return false;
  const at = totpVerifiedAt(claims);
  return at !== null && at >= nowSeconds - maxAgeSeconds;
}

/** Reads the claims of the browser's own access token to decide whether to ask again; never used to grant access. */
export function tokenClaims(accessToken: string): unknown {
  try {
    const part = accessToken.split(".")[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, "="))) as unknown;
  } catch {
    return null;
  }
}
