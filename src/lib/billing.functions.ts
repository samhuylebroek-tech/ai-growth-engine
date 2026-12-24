import { createServerFn } from "@tanstack/react-start";
import type Stripe from "stripe";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  SELLABLE_PLANS,
  chargeMatchesListPrice,
  priceIdFor,
  type StripeSubFields,
} from "./billing";
import { sameOriginReturnUrl } from "./billing-return-url";
import { checkoutIdempotencyKey } from "./billing-request";
import { createStripeClient, getStripeErrorMessage } from "./stripe.server";
import { testPaymentsBlocked } from "./payments-open";

const NOT_OPEN = "Online payment is not open yet.";

const env = z.enum(["sandbox", "live"]);
const returnUrl = z.string().url().max(1000);

async function assertOwner(supabase: SupabaseClient<Database>, orgId: string) {
  const r = await supabase.rpc("has_org_role", { _org: orgId, _min: "owner" });
  if (r.error || r.data !== true)
    throw new Error("Only the organization owner can manage the subscription.");
}

export const createPlanCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        orgId: z.guid(),
        plan: z.enum(SELLABLE_PLANS),
        cycle: z.enum(["monthly", "yearly"]),
        returnUrl,
        environment: env,
        requestKey: z.guid(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<{ clientSecret: string } | { error: string }> => {
    const { supabase, userId } = context;
    await assertOwner(supabase, data.orgId);
    if (testPaymentsBlocked(data.environment, new URL(getRequest().url).hostname))
      return { error: NOT_OPEN };
    const returnUrl = sameOriginReturnUrl(data.returnUrl, new URL(getRequest().url).origin);
    const res = await supabase
      .from("subscriptions")
      .select("*")
      .eq("org_id", data.orgId)
      .maybeSingle();
    if (res.error) return { error: "Your plan could not be checked. Nothing was used; try again." };
    const sub = { data: res.data as StripeSubFields | null };
    if (
      sub.data?.provider === "stripe" &&
      ["active", "trialing", "past_due"].includes(sub.data.status ?? "")
    )
      return {
        error:
          "This organization already has a subscription. Use Manage subscription to change plans.",
      };
    // Only a plan that is on sale right now can be bought, at exactly its listed price.
    const listed = await supabase
      .from("plans")
      .select("key,active,is_public,price_monthly_eur,price_yearly_eur")
      .eq("key", data.plan)
      .maybeSingle();
    if (listed.error)
      return { error: "Your plan could not be checked. Nothing was used; try again." };
    if (!listed.data?.active || !listed.data.is_public)
      return { error: "This plan is not available." };
    const listPrice =
      data.cycle === "yearly" ? listed.data.price_yearly_eur : listed.data.price_monthly_eur;
    try {
      const stripe = createStripeClient(data.environment);
      const prices = await stripe.prices.list({ lookup_keys: [priceIdFor(data.plan, data.cycle)] });
      const price = prices.data[0];
      if (!price) return { error: "Price not found" };
      if (!chargeMatchesListPrice(price.unit_amount, price.currency, listPrice)) {
        console.error(`[payments] price mismatch for ${data.plan}_${data.cycle}`);
        return { error: "This plan is not available." };
      }
      const { data: u } = await supabase.auth.getUser();
      // A customer made in test mode does not exist in live mode (and the reverse).
      let customer =
        (sub.data?.payment_environment === data.environment
          ? sub.data.stripe_customer_id
          : undefined) ?? undefined;
      if (!customer) {
        const found = await stripe.customers.search({
          query: `metadata['orgId']:'${data.orgId}'`,
          limit: 1,
        });
        customer =
          found.data[0]?.id ??
          (
            await stripe.customers.create(
              {
                ...(u.user?.email && { email: u.user.email }),
                metadata: { orgId: data.orgId, userId },
              },
              {
                idempotencyKey: checkoutIdempotencyKey(
                  data.environment,
                  data.orgId,
                  data.requestKey,
                  "customer",
                ),
              },
            )
          ).id;
      }
      const session = await stripe.checkout.sessions.create(
        {
          line_items: [{ price: price.id, quantity: 1 }],
          mode: "subscription",
          ui_mode: "embedded_page",
          return_url: returnUrl,
          customer,
          managed_payments: { enabled: true },
          metadata: { orgId: data.orgId, userId, managed_payments: "true" },
          subscription_data: { metadata: { orgId: data.orgId, userId } },
        } as Stripe.Checkout.SessionCreateParams,
        {
          idempotencyKey: checkoutIdempotencyKey(
            data.environment,
            data.orgId,
            data.requestKey,
            "session",
          ),
        },
      );
      return { clientSecret: session.client_secret ?? "" };
    } catch (e) {
      return { error: getStripeErrorMessage(e) };
    }
  });

export const createBillingPortal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ orgId: z.guid(), returnUrl, environment: env }).parse(d))
  .handler(async ({ data, context }): Promise<{ url: string } | { error: string }> => {
    await assertOwner(context.supabase, data.orgId);
    if (testPaymentsBlocked(data.environment, new URL(getRequest().url).hostname))
      return { error: NOT_OPEN };
    const returnUrl = sameOriginReturnUrl(data.returnUrl, new URL(getRequest().url).origin);
    const res = await context.supabase
      .from("subscriptions")
      .select("*")
      .eq("org_id", data.orgId)
      .maybeSingle();
    const sub = { data: res.data as StripeSubFields | null };
    if (!sub.data?.stripe_customer_id || sub.data.payment_environment !== data.environment)
      return { error: "No online subscription found for this organization." };
    try {
      const portal = await createStripeClient(data.environment).billingPortal.sessions.create({
        customer: sub.data.stripe_customer_id,
        return_url: returnUrl,
      });
      return { url: portal.url };
    } catch (e) {
      return { error: getStripeErrorMessage(e) };
    }
  });
