# Payments and subscriptions: how it works, what was wrong, what is still open

Reviewed on 21 Dec 2026 against the code, the database and the Stripe test account.

## How it works today

1. **Catalog.** Plans, prices, monthly credits and limits live in the database (`plans`, `plan_entitlements`). The website and the in-app Billing page read them from there. Stripe holds one product per plan with a monthly and a yearly price, found by a readable key such as `growth_monthly`.
2. **Sign-up.** A new organization starts on a 14-day trial (no card). Sign-in is email/password, Google or Microsoft.
3. **Buying.** Only the organization owner can start checkout (checked on the server). The payment form opens inside the app (Stripe embedded checkout, tax handled by Stripe). The server checks the owner role, the plan and the price before creating the session.
4. **Activation.** Stripe calls the app's webhook. The signature and age of the message are verified, then one database function (`apply_stripe_subscription`) updates the subscription and tops up this month's credits to the plan amount. Duplicate and out-of-order messages are ignored. Browsers cannot call that function.
5. **Access.** Every paid feature checks `org_plan_active` in the database: active, or trial not yet ended.
6. **Changing or cancelling.** "Manage subscription" opens Stripe's customer portal. Cancelling keeps access until the end of the paid period; a plan change applies immediately and is prorated on the next invoice.
7. **Monthly credits.** On the first use in a new calendar month the plan's credits are topped up once (also for yearly plans).

## Problems found and fixed in this round

| Problem | Effect | Fix |
| --- | --- | --- |
| Stripe only had the old plans (Starter, Professional, Business at €399, Agency) | Essential, Growth and Pro could not be bought; **Business would have been charged €399 while the site shows €149** | Created Essential, Growth and Pro in Stripe test mode and replaced the Business prices (monthly €149, yearly €1,490) |
| Checkout accepted the retired plan names | A crafted request could still buy a plan that is no longer sold | Checkout only accepts the four current plans and checks that the plan is on sale |
| Nothing compared the Stripe amount with the listed price | A stale Stripe price would be charged silently | Checkout stops when the amount to be charged differs from the listed price |
| The customer portal was never configured | "Manage subscription" failed in test mode | Portal configured in test mode: cancel at period end, switch between the four plans with proration, update card and invoice details, invoice history |
| The Billing page offered retired plans to platform staff | Confusing | Only plans on sale (and the customer's own current plan) are listed |

All fixes have automated tests. Nothing was changed in live mode; live payments are still off.

## Gaps that need your decision or a database change

1. **Failed renewal payment.** Today access stops the moment Stripe reports a failed payment, while Stripe retries for days. Usual practice is to keep access during the retries. (Question asked.)
2. **Unused credits.** Your pricing document says unused monthly credits expire. Today they carry over: each month adds the full plan amount on top of what is left. Needs a database change. (Question asked.)
3. **Extra credit bundles** (100/€9, 300/€24, 750/€49) cannot be bought yet: no one-time checkout and no function that adds purchased credits exactly once. Needs a database change.
4. **Fixed credits per action** (1/3/5/10/15/20). Credits are still counted by answer length. Needs a database change in the metering functions.
5. **Usage notices at 50/80/100%** exist in the owner command center but customers are not told yet.
6. **Downgrade below current use.** A customer with 3 businesses can move to a plan that allows 1; existing businesses stay, only new ones are refused. Decide whether that is acceptable.
7. **Account deletion** does not cancel the Stripe subscription; today that is a manual step.
8. **Trial credits.** The trial gives 200 credits, more than Essential (75) and close to Growth (250). Probably not intended.
9. **Test payments and the live database.** Preview and the published site share one database. A test payment made in the preview therefore activates a real plan for that organization. Checkout is closed on the public site until live payments are on; when you go live, test subscriptions must stop counting on the public site.
10. **Go-live work (not started, needs your approval):** live products and prices, live portal configuration, Stripe verification, switching the public site to live mode.

## How to test in the preview (test mode, no real money)

Use an organization you do not mind changing: the plan really changes in the shared database.

1. Open the preview, sign in as the organization owner, go to **Account → Billing**.
2. Under the plan you want, choose **Monthly** or **Yearly**. The payment form opens with an orange "Test mode" note.
3. Pay with card **4242 4242 4242 4242**, any future expiry date, any 3-digit code, any name and a Belgian address.
4. You return to Billing with "Payment received". Within about a minute the plan shows as active with a renewal date, and the credit balance is topped up to the plan amount.
5. Choose **Manage subscription** (opens in a new tab): switch to another plan and check that Billing shows the new plan; then cancel and check that Billing shows "Cancelled: access until …".
6. Failed payment: start again with card **4000 0000 0000 0002**; the form must refuse it and the plan must stay unchanged.
7. Extra verification (3-D Secure): card **4000 0025 0000 3155**; complete the test verification and check that the plan becomes active.
8. As a member who is not the owner: Billing must show "Only the organization owner can change the subscription" and no payment buttons.
