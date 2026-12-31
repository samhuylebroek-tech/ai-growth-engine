import { hostKind } from "@/lib/security-headers";

/**
 * Test payments charge no money but would still unlock a paid plan and its credits. They are therefore only
 * accepted on local and preview addresses, never on the public site; there, checkout opens once live payments are on.
 */
export function testPaymentsBlocked(environment: "sandbox" | "live", hostname: string): boolean {
  return environment === "sandbox" && hostKind(hostname) === "public";
}
