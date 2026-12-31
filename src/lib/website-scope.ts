// Website analysis scope (phase-6 hardening, staging): an editor may analyze the business's registered website
// and its subdomains. Another domain needs explicit confirmation and at most one new domain per day per business.
export type WebsiteScopeDecision =
  | { ok: true; host: string; other: boolean }
  | {
      ok: false;
      reason: "invalid_url" | "no_registered_site" | "needs_confirmation" | "daily_cap";
    };

export function hostOf(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const s = raw.trim();
  if (!s) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const h = u.hostname.toLowerCase().replace(/\.$/, "");
    return h.includes(".") ? h.replace(/^www\./, "") : null;
  } catch {
    return null;
  }
}

/** Same site = the registered host itself or a real subdomain of it; look-alikes never match. */
export function isSameSite(host: string, registered: string): boolean {
  return host === registered || host.endsWith(`.${registered}`);
}

/**
 * A business has one registered website. Once it is set, fetching or saving a different site is an
 * administrator's decision; an editor keeps working on the registered site and its subdomains.
 */
export function isDifferentSite(requestedUrl: string, registeredWebsite: string | null): boolean {
  const registered = hostOf(registeredWebsite);
  if (!registered) return false;
  const requested = hostOf(requestedUrl);
  return !(requested && isSameSite(requested, registered));
}

/** Choosing the site the app will visit is an administrator's decision: the first one and every later change. */
export function siteNeedsAdmin(requestedUrl: string, registeredWebsite: string | null): boolean {
  return !hostOf(registeredWebsite) || isDifferentSite(requestedUrl, registeredWebsite);
}

export const WEBSITE_CHANGE_NEEDS_ADMIN =
  "Only an administrator can choose or change the registered website.";

export function decideWebsiteScope(i: {
  requestedUrl: string;
  registeredWebsite: string | null;
  confirmOtherDomain: boolean;
  /** Hosts outside the registered site already analyzed for this business today. */
  otherHostsToday: readonly string[];
}): WebsiteScopeDecision {
  const host = hostOf(i.requestedUrl);
  if (!host) return { ok: false, reason: "invalid_url" };
  const registered = hostOf(i.registeredWebsite);
  if (registered && isSameSite(host, registered)) return { ok: true, host, other: false };
  if (!i.confirmOtherDomain)
    return { ok: false, reason: registered ? "needs_confirmation" : "no_registered_site" };
  const others = new Set(i.otherHostsToday.map((h) => hostOf(h)).filter(Boolean) as string[]);
  if (others.has(host)) return { ok: true, host, other: true };
  if (others.size >= 1) return { ok: false, reason: "daily_cap" };
  return { ok: true, host, other: true };
}

export const WEBSITE_SCOPE_MESSAGES: Record<
  Exclude<WebsiteScopeDecision, { ok: true }>["reason"],
  string
> = {
  invalid_url: "Enter a valid website address.",
  no_registered_site: "Add the business website to the profile first.",
  needs_confirmation: "Only the business's registered website can be analyzed.",
  daily_cap: "Only one website outside the registered site can be analyzed per business per day.",
};
