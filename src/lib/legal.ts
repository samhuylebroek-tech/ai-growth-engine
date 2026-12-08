export const LEGAL_PROVIDER = "Mona";
export const CUSTOMER_RETENTION_DAYS = 90;

/** Kept empty until the owner supplies a monitored support/privacy address. */
export const SUPPORT_EMAIL: string | null = null;

export function supportMailto() {
  return SUPPORT_EMAIL ? `mailto:${SUPPORT_EMAIL}` : null;
}
