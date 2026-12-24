// Code-wide security boundaries, checked on every test run (and in CI): a change that crosses one fails here.
// These read the source as text; they complement, not replace, the database RLS suites and behavior tests.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..");
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === "test" || n === "generated" ? [] : files(p);
    return /\.(ts|tsx)$/.test(n) && !/\.test\.tsx?$/.test(n) ? [p] : [];
  });
}
const SRC = files(ROOT).map((p) => ({
  path: relative(ROOT, p).replaceAll("\\", "/"),
  text: readFileSync(p, "utf8"),
}));
const using = (re: RegExp) =>
  SRC.filter((f) => re.test(f.text))
    .map((f) => f.path)
    .sort();
const generatedClient = (p: string) => p.startsWith("integrations/supabase/");

describe("security boundaries in app code", () => {
  it("has source files to check", () => expect(SRC.length).toBeGreaterThan(100));

  it("imports the privileged database client only in the signature-verified payments webhook", () => {
    expect(
      using(/integrations\/supabase\/client\.server/).filter((p) => !generatedClient(p)),
    ).toEqual(["routes/api/public/payments/webhook.ts"]);
  });

  it("never reads staging-only secrets, so the live app cannot use staging credentials", () => {
    expect(
      using(/STAGING_(DB_MIGRATION_URL|AI_ACCOUNTING_SECRET|SUPABASE_PUBLISHABLE_KEY)/),
    ).toEqual([]);
  });

  it("mentions the service-role key only in the generated client and the environment guard that refuses it", () => {
    expect(using(/SERVICE_ROLE/)).toEqual([
      "integrations/supabase/client.server.ts",
      "lib/environment.ts",
    ]);
  });

  it("exposes no secret-looking build variables to the browser", () => {
    const names = [
      ...new Set(
        SRC.flatMap((f) =>
          [...f.text.matchAll(/import\.meta\.env(?:\.|\[["'])([A-Z0-9_]+)/g)].map((m) => m[1]),
        ),
      ),
    ];
    // The payments client token is a publishable pk_ key, safe in the browser by design.
    const publishable = new Set(["VITE_PAYMENTS_CLIENT_TOKEN"]);
    expect(
      names.filter(
        (n) => /SECRET|TOKEN|PASSWORD|SERVICE|PRIVATE/.test(n ?? "") && !publishable.has(n ?? ""),
      ),
    ).toEqual([]);
  });

  it("reads server settings only in server-only modules", () => {
    const ok = (p: string) =>
      generatedClient(p) ||
      p === "start.ts" ||
      // The managed-email scaffold's fixed server helper and authenticated server routes.
      p === "lib/email-templates/send-email.ts" ||
      p.startsWith("routes/lovable/") ||
      /\.functions\.ts$|\.server\.ts$/.test(p);
    expect(using(/process\.env/).filter((p) => !ok(p))).toEqual([]);
  });

  it("reaches the AI provider only through the metered entry point", () => {
    expect(using(/ai\/provider\.server/)).toEqual(["lib/ai.functions.ts"]);
  });

  it("makes outbound network calls only from reviewed server modules", () => {
    const allowed = [
      "lib/ai.functions.ts",
      "lib/integrations.functions.ts",
      // Reviewed publishable-key RPC transport, guarded to the authorized staging runtime; no provider calls.
      "lib/lead.functions.ts",
      // Reviewed publishable-key RPC transport for the signed inbound webhook; only to the project's own API.
      "lib/integrations/webhook.server.ts",
      "lib/seo.functions.ts",
      // Reviewed same-origin region lookup for consent; no credentials, user data or third-party URL.
      "lib/consent.ts",
      // Reviewed DNS-over-HTTPS lookup to one fixed resolver host; sends only the hostname.
      "lib/security/dns-guard.ts",
      // Reviewed payment transport: only to the connector gateway.
      "lib/stripe.server.ts",
      // Reviewed fixed Firecrawl gateway: explicit public query only, bounded excerpts; behavioral tests guard transport.
      "lib/public-research.server.ts",
      "server.ts",
    ];
    expect(
      using(/(?<![.\w])fetch\(/).filter((p) => !generatedClient(p) && !allowed.includes(p)),
    ).toEqual([]);
  });

  it("keeps the consent region lookup same-origin and credential-free", () => {
    const source = SRC.find((f) => f.path === "lib/consent.ts")!.text;
    expect(source).toContain('fetch("/cdn-cgi/trace"');
    expect(source).not.toMatch(/fetch\(\s*["']https?:/i);
    expect(source).not.toMatch(/fetch\([^)]*credentials/i);
  });

  it("renders raw HTML only in the chart style block", () => {
    expect(using(/dangerouslySetInnerHTML/)).toEqual(["components/ui/chart.tsx"]);
  });

  it("keeps the request body limit and the environment guard installed", () => {
    const start = SRC.find((f) => f.path === "start.ts")!.text;
    const installed = /requestMiddleware: \[([^\]]*)\]/.exec(start)?.[1] ?? "";
    expect(
      installed
        .split(",")
        .map((name) => name.trim())
        .filter(Boolean),
    ).toEqual([
      "errorMiddleware",
      "securityHeadersMiddleware",
      "environmentMiddleware",
      "bodyLimitMiddleware",
      "csrfMiddleware",
    ]);
  });
});
