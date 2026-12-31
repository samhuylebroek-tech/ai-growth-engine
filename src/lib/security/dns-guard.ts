// Resolves a hostname before each outbound hop and refuses it when any address is private, so a public
// name that points at internal addresses (DNS rebinding setup, internal CNAMEs) is never fetched.
// Remaining risk: the runtime resolves again on fetch, so a record that flips within its TTL can still race.
export type DnsResolver = (host: string) => Promise<string[]>;

const V4_PRIVATE = [
  /^0\./,
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
  /^192\.0\.0\./,
  /^198\.1[89]\./,
  /^2(2[4-9]|[3-5]\d)\./,
];

export function isPrivateAddress(raw: string): boolean {
  const ip = raw.toLowerCase().replace(/^\[|\]$/g, "");
  if (/^\d+\.\d+\.\d+\.\d+$/.test(ip)) return V4_PRIVATE.some((r) => r.test(ip));
  if (!ip.includes(":")) return true; // unknown shape: fail closed
  const mapped = ip.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped?.[1]) return isPrivateAddress(mapped[1]);
  return (
    ip === "::" ||
    ip === "::1" ||
    /^f[cd]/.test(ip) ||
    /^fe[89ab]/.test(ip) ||
    /^ff/.test(ip) ||
    ip.startsWith("64:ff9b:") ||
    ip.startsWith("2001:db8") ||
    ip.startsWith("::ffff:")
  );
}

/** DNS-over-HTTPS lookup of A and AAAA records (runtime has no system resolver API). */
export const dohResolver: DnsResolver = async (host) => {
  const out: string[] = [];
  for (const type of ["A", "AAAA"]) {
    const res = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=${type}`,
      { headers: { accept: "application/dns-json" }, cache: "no-store" },
    );
    if (!res.ok) throw new Error("Website address could not be checked");
    const json = (await res.json()) as { Answer?: { type: number; data: string }[] };
    for (const a of json.Answer ?? []) if (a.type === 1 || a.type === 28) out.push(a.data);
  }
  return out;
};

export async function assertPublicHost(host: string, resolve: DnsResolver): Promise<void> {
  const addrs = await resolve(host);
  if (addrs.length === 0) throw new Error("Website address could not be found");
  if (addrs.some(isPrivateAddress)) throw new Error("Website points to a private network address");
}
