import { createFileRoute } from "@tanstack/react-router";
import { type SubscriptionEvent, subscriptionSyncArgs } from "@/lib/billing-sync";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";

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
