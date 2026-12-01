import { createFileRoute } from "@tanstack/react-router";
import { mapStripeStatus, parsePriceId } from "@/lib/billing";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";

const ORG = /^[0-9a-f-]{36}$/i;
const iso = (s?: number | null) => (s ? new Date(s * 1000).toISOString() : null);

type Period = { current_period_start?: number; current_period_end?: number };
type SubObject = Period & {
  id: string;
  status: string;
  customer: string | { id: string };
  metadata?: Record<string, string>;
  trial_end?: number | null;
  cancel_at_period_end?: boolean;
  items?: {
    data?: Array<
      Period & { price?: { lookup_key?: string | null; metadata?: Record<string, string> } }
    >;
  };
};

async function syncSubscription(
  event: { id: string; type: string; created: number; data: { object: unknown } },
  env: StripeEnv,
) {
  const s = event.data.object as SubObject;
  const orgId = s.metadata?.["orgId"];
  const item = s.items?.data?.[0];
  const price = parsePriceId(
    item?.price?.lookup_key ?? item?.price?.metadata?.["lovable_external_id"],
  );
  if (!orgId || !ORG.test(orgId) || !price) {
    console.error("payments webhook: subscription without known org or plan", event.id);
    return;
  }
  // Signature-verified webhook is the only service-role caller; it may only run this one billing function.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const status =
    event.type === "customer.subscription.deleted" ? "canceled" : mapStripeStatus(s.status);
  const { error } = await supabaseAdmin.rpc(
    "apply_stripe_subscription" as never,
    {
      _event_id: event.id,
      _env: env,
      _event_type: event.type,
      _event_at: iso(event.created),
      _org: orgId,
      _plan: price.plan,
      _cycle: price.cycle,
      _status: status,
      _customer: typeof s.customer === "string" ? s.customer : s.customer.id,
      _subscription: s.id,
      _period_start: iso(item?.current_period_start ?? s.current_period_start),
      _period_end: iso(item?.current_period_end ?? s.current_period_end),
      _trial_end: iso(s.trial_end),
      _cancel_at_end: !!s.cancel_at_period_end,
    } as never,
  );
  if (error) throw new Error(`billing sync failed: ${error.message}`);
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live")
          return Response.json({ received: true, ignored: "invalid env" });
        let event;
        try {
          event = await verifyWebhook(request, rawEnv);
        } catch {
          return new Response("Invalid signature", { status: 400 });
        }
        try {
          if (event.type.startsWith("customer.subscription."))
            await syncSubscription(event, rawEnv);
          return Response.json({ received: true });
        } catch (e) {
          console.error("payments webhook error", e);
          return new Response("Webhook error", { status: 500 });
        }
      },
    },
  },
});
