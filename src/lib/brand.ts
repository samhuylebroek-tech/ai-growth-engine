// Approved visible product identity. Internal project/repository names and frozen identifiers stay unchanged.
export const BRAND = {
  name: "Upnova",
  domain: "upnova.be",
  email: {
    /** Owner-confirmed mailbox; app sending still requires a verified sender domain. */
    info: "info@upnova.be",
    /** Sender for automatic (test) mails only after the sending domain is verified. */
    noreply: "info@upnova.be",
    support: "info@upnova.be",
  },
} as const;

/** Technical identifiers that must NOT change with the visible brand. */
export const FROZEN_IDENTIFIERS = [
  "ai-growth:checkout:", // Stripe idempotency key prefix; changing it breaks retry deduplication
  "ai-growth-engine-personal-export-v1", // versioned export format read back by users/tools
  "samhuylebroek-tech/ai-growth-engine", // GitHub repository used by CI status checks
] as const;
