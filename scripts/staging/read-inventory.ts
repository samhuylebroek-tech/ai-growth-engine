// Read-only phase-0 inventory. Uses the existing target/marker guard; never restores accounts.
import { connectStaging } from "./db";

const { sql } = await connectStaging();
try {
  await sql.begin(async (tx) => {
    await tx`set transaction read only`;
    const [summary] = await tx`select
      (select count(*)::int from pg_tables where schemaname='public') public_tables,
      (select count(*)::int from pg_tables where schemaname='public' and rowsecurity) rls_tables,
      (select count(*)::int from pg_policies where schemaname='public') policies,
      (select count(*)::int from pg_indexes where schemaname='public') indexes,
      (select count(*)::int from pg_trigger t join pg_class c on c.oid=t.tgrelid
        join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and not t.tgisinternal) triggers,
      (select count(*)::int from auth.users where raw_app_meta_data->>'staging_test_user'='true') marked_qa_accounts,
      (select count(*)::int from auth.users where raw_app_meta_data->>'staging_test_user'='true'
        and email_confirmed_at is not null) confirmed_marked_qa_accounts,
      (select count(*)::int from storage.buckets) buckets,
      (select count(*)::int from storage.buckets where public) public_buckets,
      (select count(*)::int from drizzle.__drizzle_migrations) migration_count`;
    const proposals =
      await tx`select to_regclass('ops_staging.applied_proposals') is not null as present`;
    console.log(
      JSON.stringify(
        {
          environment: "isolated staging",
          readOnly: true,
          ...summary,
          proposalLedgerPresent: proposals[0]?.present,
        },
        null,
        2,
      ),
    );
  });
} finally {
  await sql.end();
}
