// Fires the same and different signed webhook deliveries in parallel on staging to prove that concurrent
// deliveries never store a value twice. Uses the QA business FitLab Gent when present; measurements are
// permanent by design, so the QA webhook is revoked at the end and its values stay as labelled history.
// Usage: bun scripts/staging/webhook-concurrency.ts
import { createHmac } from "node:crypto";
import { connectStaging } from "./db";

const { sql } = await connectStaging();
const [m] =
  await sql`select md.id, o.created_by from metric_definitions md join organizations o on o.id = md.org_id
  where not md.archived and md.unit = 'count' and org_plan_active(md.org_id)
  order by (o.name = 'FitLab Gent') desc limit 1`;
const claims = (sub?: string) =>
  JSON.stringify(sub ? { role: "authenticated", sub } : { role: "anon" });
const [{ r }] = await sql.begin(async (tx) => {
  await tx`select set_config('request.jwt.claims', ${claims(m.created_by)}, true)`;
  await tx.unsafe("set local role authenticated");
  return tx`select create_integration_webhook(${m.id}, 'n8n', 'QA concurrency') as r`;
});
const id = r.id as string;
const secret = r.secret as string;
await sql.end();

const deliver = async (body: string) => {
  const { sql: c } = await connectStaging();
  const ts = Math.floor(Date.now() / 1000);
  const sig = createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex");
  try {
    const [{ out }] = await c.begin(async (tx) => {
      await tx`select set_config('request.jwt.claims', ${claims()}, true)`;
      await tx.unsafe("set local role anon");
      return tx`select receive_integration_webhook(${id}, ${ts}, ${sig}, ${body}) as out`;
    });
    return out.status as string;
  } finally {
    await c.end();
  }
};
const same = '{"event_id":"cc-1","period":"2026-08","value":3}';
const sameResults = await Promise.all(Array.from({ length: 6 }, () => deliver(same)));
const diff = await Promise.all(
  [4, 5, 6].map((v, i) => deliver(`{"event_id":"cc-d${i}","period":"2026-07","value":${v}}`)),
);
const { sql: q } = await connectStaging();
const [{ n }] =
  await q`select count(*)::int as n from performance_measurements where request_key = md5(${"webhook:" + id + ":cc-1"})::uuid`;
const chain =
  await q`select value, corrects_id is not null as is_correction from performance_measurements
  where metric_id = ${m.id} and source = 'webhook:n8n' and period_start = '2026-07-01' order by created_at`;
const live = chain.length - chain.filter((x) => x.is_correction).length;
await q.begin(async (tx) => {
  await tx`select set_config('request.jwt.claims', ${claims(m.created_by)}, true)`;
  await tx.unsafe("set local role authenticated");
  await tx`select revoke_integration_webhook(${id})`;
});
await q.end();
const ok =
  n === 1 &&
  sameResults.filter((s) => s === "created").length === 1 &&
  sameResults.every((s) => s === "created" || s === "duplicate") &&
  chain.length === 3 &&
  live === 1;
console.log(
  JSON.stringify({ ok, sameResults, stored: n, diff, julyRows: chain.length, revoked: true }),
);
if (!ok) process.exit(1);
