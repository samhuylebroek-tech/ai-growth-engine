// A visitor of a public enquiry form is recognised by a keyed one-way fingerprint, never by the address
// itself. The UTC day is part of it, so the same visitor gets a new fingerprint every day and an old one
// cannot be linked to a later visit. The database enforces the limit; this only names the visitor.
export const LEAD_VISITOR_LIMIT_PER_HOUR = 5;

const hex = (bytes: ArrayBuffer) =>
  [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");

/** First address of the proxy headers, bounded; an unreadable address shares one strict bucket. */
export function visitorAddress(
  connecting: string | null | undefined,
  fallback: string | null | undefined,
): string {
  const first = (connecting ?? "").split(",")[0]?.trim() || (fallback ?? "").split(",")[0]?.trim();
  return first && first.length <= 64 && /^[0-9a-fA-F:.]+$/.test(first)
    ? first.toLowerCase()
    : "unknown";
}

export async function leadVisitorHash(secret: string, address: string, now: Date): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const day = now.toISOString().slice(0, 10);
  return hex(
    await crypto.subtle.sign("HMAC", key, encoder.encode(`lead-visitor:${day}:${address}`)),
  );
}
