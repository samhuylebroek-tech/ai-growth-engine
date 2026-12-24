import { BRAND } from "@/lib/brand";

export const LEGAL_PROVIDER = "Upnova";
export const CUSTOMER_RETENTION_DAYS = 90;

/** Desired public support/privacy contact; mailbox delivery is not verified. */
export const SUPPORT_EMAIL: string | null = BRAND.email.info;

export function supportMailto() {
  return SUPPORT_EMAIL ? `mailto:${SUPPORT_EMAIL}` : null;
}
