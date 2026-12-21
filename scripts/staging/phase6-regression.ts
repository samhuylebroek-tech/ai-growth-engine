// Staging rollback regression using existing QA users, never mutating auth.users.
import { readFileSync } from "node:fs";
import { connectStaging } from "./db";
import { reuseQaFixtures } from "./reuse-fixtures";

const suites = [
  "sql/rls_isolation.sql",
  "sql/storage_isolation.sql",
  "sql/workspace_authorization.sql",
  "sql/context_isolation.sql",
  "sql/growth_plans.sql",
  "sql/approval_policies.sql",
  "sql/content_studio.sql",
  "sql/campaign_work_preparation.sql",
  "sql/performance_measurements.sql",
  "sql/active_ai_dispatch.sql",
  "sql/ai_receipt_security.sql",
  "sql/single_ai_recovery.sql",
  "sql/single_ai_revocation.sql",
  "sql/credit_reservations.sql",
  "staging/phase6-invitations.sql",
  "proposals/0090_rate_limits.test.sql",
  "proposals/0091_business_answers.test.sql",
  "proposals/0092_campaign_proposal_decisions.test.sql",
  "proposals/0096_initiative_campaign_work.test.sql",
  "proposals/0098_webhook_value_hardening.test.sql",
  "proposals/0109_lead_visitor_limit.test.sql",
  "staging/phase6-commercial.sql",
];
const { sql } = await connectStaging();
try {
  const users = await sql`select id from auth.users
    where raw_app_meta_data->>'staging_test_user'='true'
    and email_confirmed_at is not null order by id`;
  if (users.length < 5) throw new Error("Five explicitly marked existing QA users required");
  const ids = users.map((u) => u.id as string);
  const tables = await sql`select schemaname, tablename from pg_tables
    where schemaname in ('public','auth') order by schemaname,tablename`;
  const counts = async () => {
    const out: Record<string, string> = {};
    for (const t of tables) {
      const rows = await sql.unsafe(
        `select count(*)::text as n from "${String(t.schemaname).replaceAll('"', '""')}"."${String(t.tablename).replaceAll('"', '""')}"`,
      );
      out[`${t.schemaname}.${t.tablename}`] = rows[0]!.n;
    }
    return out;
  };
  const before = await counts();
  let passed = 0;
  for (const suite of suites) {
    const body = reuseQaFixtures(readFileSync(`tests/${suite}`, "utf8"), ids);
    try {
      await sql.begin(async (tx) => {
        await tx.unsafe(body);
        throw new Error("NO_RESULT");
      });
    } catch (e) {
      const message = (e as Error).message.replace(/\s+/g, " ").slice(0, 350);
      const ok = /(_RESULT pass=\d+ fail=0\b|_OK\b)/.test(message);
      if (ok) passed++;
      console.log(`${ok ? "PASS" : "FAIL"} ${suite}: ${message}`);
    }
  }
  const after = await counts();
  const unchanged = JSON.stringify(before) === JSON.stringify(after);
  console.log(
    JSON.stringify({
      suites: suites.length,
      passed,
      tablesChecked: tables.length,
      unchanged,
      authMutations: 0,
    }),
  );
  if (!unchanged || passed !== suites.length) process.exitCode = 1;
} finally {
  await sql.end();
}
