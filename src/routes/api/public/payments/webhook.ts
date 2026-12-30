import { createFileRoute } from "@tanstack/react-router";
import {
  type ChargeLike,
  type SubscriptionEvent,
  isReversalEvent,
  paymentReversalArgs,
  reversalChargeId,
  subscriptionSyncArgs,
} from "@/lib/billing-sync";
import { type StripeEnv, createStripeClient, verifyWebhook } from "@/lib/stripe.server";

async function syncSubscription(event: SubscriptionEvent, env: StripeEnv) {
  const args = subscriptionSyncArgs(event, env);
  if (!args) {
    console.error("payments webhook: subscription without known org or plan", event.id);
    return;
  }
  // Signature-verified webhook is the only service-role caller; it may only run this one billing function.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.rpc("apply_stripe_subscription" as never, args as never);
  if (error) throw new Error(`billing sync failed: ${error.message}`);
}

/** Money that goes back (refund or dispute) takes the credits it paid for back as well. */
async function syncReversal(event: SubscriptionEvent, env: StripeEnv) {
  const chargeId = reversalChargeId(event);
  if (!chargeId) {
    console.error("payments webhook: reversal without a charge", event.id);
    return;
  }
  // A dispute only names its charge; the charge is read from the provider, not trusted from elsewhere.
  const charge: ChargeLike =
    event.type === "charge.refunded"
      ? (event.data.object as ChargeLike)
      : await createStripeClient(env).charges.retrieve(chargeId);
  const args = paymentReversalArgs(event, env, charge);
  if (!args) {
    console.error("payments webhook: reversal without customer or amount", event.id);
    return;
  }
  // Same boundary as the subscription sync: one role-checked billing function, nothing else.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc(
    "apply_stripe_payment_reversal" as never,
    args as never,
  );
  if (error) throw new Error(`payment reversal failed: ${error.message}`);
  if (data === "unknown_customer")
    console.error("payments webhook: reversal for an unknown customer", event.id);
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live")
          return new Response("Invalid environment", { status: 400 });
        let event;
        try {
          event = await verifyWebhook(request, rawEnv);
        } catch {
          return new Response("Invalid signature", { status: 400 });
        }
        try {
          if (event.type.startsWith("customer.subscription."))
            await syncSubscription(event, rawEnv);
          else if (isReversalEvent(event.type)) await syncReversal(event, rawEnv);
          return Response.json({ received: true });
        } catch (e) {
          console.error("payments webhook error", e);
          return new Response("Webhook error", { status: 500 });
        }
      },
    },
  },
});
