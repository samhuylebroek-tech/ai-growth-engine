// Staging-only end-to-end payment check (Stripe TEST mode). Usage: bun scripts/staging/payment-e2e.ts
// Real sandbox subscription -> Stripe's own events -> signed with the sandbox webhook secret ->
// the app's verifyWebhook + subscriptionSyncArgs -> apply_stripe_subscription on staging, as service_role.
// Runs in one rolled-back transaction, and deletes the Stripe test customer afterwards.
import { connectStaging } from "./db";
import { createStripeClient, verifyWebhook } from "../../src/lib/stripe.server";
import { type SubscriptionEvent, subscriptionSyncArgs } from "../../src/lib/billing-sync";

const stripe = createStripeClient("sandbox");
const { sql } = await connectStaging();
const checks: Array<[string, boolean]> = [];
const check = (n: string, ok: boolean) => checks.push([n, ok]);
let customerId: string | undefined;

async function eventsFor(subId: string, want: number) {
  for (let i = 0; i < 30; i++) {
    const list = await stripe.events.list({
      limit: 30,
      types: [
        "customer.subscription.created",
        "customer.subscription.updated",
        "customer.subscription.deleted",
      ],
    });
    const mine = list.data.filter((e) => (e.data.object as { id: string }).id === subId).reverse();
    if (mine.length >= want) return mine;
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("Stripe events did not arrive");
}
async function deliver(tx: typeof sql, ev: unknown) {
  const body = JSON.stringify(ev);
  const t = Math.floor(Date.now() / 1000);
  const key = new TextEncoder().encode(process.env["PAYMENTS_SANDBOX_WEBHOOK_SECRET"]!);
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const sig = Buffer.from(
    await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(`${t}.${body}`)),
  ).toString("hex");
  const req = new Request("http://staging/api/public/payments/webhook?env=sandbox", {
    method: "POST",
    body,
    headers: { "stripe-signature": `t=${t},v1=${sig}` },
  });
  const verified = (await verifyWebhook(req, "sandbox")) as SubscriptionEvent;
  const a = subscriptionSyncArgs(verified, "sandbox");
  if (!a) throw new Error("event not mappable");
  const [r] =
    await tx`select public.apply_stripe_subscription(${a._event_id}, ${a._env}, ${a._event_type}, ${a._event_at}, ${a._org}, ${a._plan}, ${a._cycle}, ${a._status}, ${a._customer}, ${a._subscription}, ${a._period_start}, ${a._period_end}, ${a._trial_end}, ${a._cancel_at_end}) as r`;
  return r.r as string;
}

try {
  const [org] =
    await sql`select id from public.organizations where name = 'Staging Bakery' limit 1`;
  const orgId = org.id as string;
  const prices = await stripe.prices.list({
    lookup_keys: ["starter_monthly", "professional_monthly"],
  });
  const price = (k: string) => prices.data.find((p) => p.lookup_key === k)!.id;
  const cust = await stripe.customers.create({ metadata: { orgId, purpose: "staging-e2e" } });
  customerId = cust.id;
  const pm = await stripe.paymentMethods.attach("pm_card_visa", { customer: cust.id });
  await stripe.customers.update(cust.id, { invoice_settings: { default_payment_method: pm.id } });
  const sub = await stripe.subscriptions.create({
    customer: cust.id,
    items: [{ price: price("starter_monthly") }],
    metadata: { orgId },
  });
  check("Stripe test card payment makes the subscription active", sub.status === "active");
  const up = await stripe.subscriptions.update(sub.id, {
    items: [{ id: sub.items.data[0]!.id, price: price("professional_monthly") }],
    proration_behavior: "create_prorations",
  });
  check(
    "upgrade applies immediately",
    up.items.data[0]!.price.lookup_key === "professional_monthly",
  );
  await stripe.subscriptions.update(sub.id, { cancel_at_period_end: true });
  const evs = await eventsFor(sub.id, 3);

  await sql
    .begin(async (tx) => {
      await tx`select set_config('request.jwt.claims', '{"role":"service_role"}', true)`;
      await tx`set local role service_role`;
      const results = [];
      for (const e of evs) results.push(await deliver(tx, e));
      check(
        "every Stripe event was recorded",
        results.every((r) => r !== "duplicate"),
      );
      check("a repeated event is ignored", (await deliver(tx, evs[0])) === "duplicate");
      const [s] =
        await tx`select plan_key, status, cancel_at_period_end, current_period_end, payment_environment from public.subscriptions where org_id = ${orgId}`;
      check("plan is Professional after the upgrade", s.plan_key === "professional");
      check(
        "cancellation keeps access until period end",
        s.status === "active" &&
          s.cancel_at_period_end === true &&
          s.current_period_end > new Date(),
      );
      check("recorded as test mode", s.payment_environment === "sandbox");
      const [a] = await tx`select public.org_plan_active(${orgId}) as ok`;
      check("plan counts as active", a.ok === true);
      throw new Error("__rollback__");
    })
    .catch((e) => {
      if (e.message !== "__rollback__") throw e;
    });
} finally {
  if (customerId) await stripe.customers.del(customerId).catch(() => {});
  await sql.end();
}
for (const [n, ok] of checks) console.log(ok ? "PASS" : "FAIL", n);
const fail = checks.filter(([, ok]) => !ok).length;
console.log(`PAYMENT_E2E_RESULT pass=${checks.length - fail} fail=${fail} (rolled back)`);
process.exit(fail ? 1 : 0);
