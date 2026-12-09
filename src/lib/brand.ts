// Prepared brand values for the Upnova transition. NOT wired into the app yet:
// the owner approves the visible switch separately (see docs/brand/upnova-transition.md).
export const NEXT_BRAND = {
  name: "Upnova",
  domain: "upnova.be",
  email: {
    /** General contact; replaces info@mona.be only after owner approval. */
    info: "info@upnova.be",
    /** Sender for automatic (test) mails once the sending domain is verified. */
    noreply: "noreply@upnova.be",
    support: "support@upnova.be",
  },
} as const;

/** Technical identifiers that must NOT change with the visible brand. */
export const FROZEN_IDENTIFIERS = [
  "ai-growth:checkout:", // Stripe idempotency key prefix; changing it breaks retry deduplication
  "ai-growth-engine-personal-export-v1", // versioned export format read back by users/tools
  "samhuylebroek-tech/ai-growth-engine", // GitHub repository used by CI status checks
] as const;
