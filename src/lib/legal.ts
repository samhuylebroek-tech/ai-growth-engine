export const LEGAL_PROVIDER = "Mona";
export const CUSTOMER_RETENTION_DAYS = 90;

/** Owner-confirmed public support/privacy contact. */
export const SUPPORT_EMAIL: string | null = "info@mona.be";

export function supportMailto() {
  return SUPPORT_EMAIL ? `mailto:${SUPPORT_EMAIL}` : null;
}
