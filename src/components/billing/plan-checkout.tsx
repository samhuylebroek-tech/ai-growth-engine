import { useEffect, useRef, useState } from "react";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { createBillingPortal, createPlanCheckout } from "@/lib/billing.functions";
import type { BillingCycle, SellablePlan } from "@/lib/billing";
import {
  getStripe,
  getStripeEnvironment,
  paymentsConfigured,
  paymentsTestMode,
} from "@/lib/stripe";
import { useI18n } from "@/lib/i18n";
import { testPaymentsBlocked } from "@/lib/payments-open";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** True on the public site while only test payments exist; read after load so server and browser render alike. */
function useCheckoutClosed(): boolean {
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    setClosed(paymentsTestMode && testPaymentsBlocked("sandbox", window.location.hostname));
  }, []);
  return closed;
}

export function PaymentModeNote() {
  const { t } = useI18n();
  const closed = useCheckoutClosed();
  if (!paymentsConfigured)
    return <p className="text-sm text-destructive">{t("account.checkout.notConfigured")}</p>;
  if (closed)
    return (
      <p className="rounded-md border border-border bg-muted px-3 py-2 text-sm">
        {t("account.checkout.notOpen")}
      </p>
    );
  if (!paymentsTestMode) return null;
  return (
    <p className="rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-sm">
      {t("account.checkout.test")}
    </p>
  );
}

export function PlanCheckoutButton({
  orgId,
  plan,
  name,
}: {
  orgId: string;
  plan: SellablePlan;
  name: string;
}) {
  const { t } = useI18n();
  const start = useServerFn(createPlanCheckout);
  const [cycle, setCycle] = useState<BillingCycle | null>(null);
  const requestKey = useRef<string | null>(null);
  const closed = useCheckoutClosed();
  if (!paymentsConfigured || closed) return null;
  const openCheckout = (next: BillingCycle) => {
    requestKey.current = crypto.randomUUID();
    setCycle(next);
  };
  const closeCheckout = () => {
    requestKey.current = null;
    setCycle(null);
  };
  const fetchClientSecret = async () => {
    const key = requestKey.current ?? (requestKey.current = crypto.randomUUID());
    const r = await start({
      data: {
        orgId,
        plan,
        cycle: cycle ?? "monthly",
        environment: getStripeEnvironment(),
        returnUrl: `${window.location.origin}/app/billing?checkout=done`,
        requestKey: key,
      },
    });
    if ("error" in r) {
      toast.error(t("account.checkout.failed", { error: r.error }));
      closeCheckout();
      throw new Error(r.error);
    }
    return r.clientSecret;
  };
  return (
    <>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => openCheckout("monthly")}>
          {t("account.checkout.monthly")}
        </Button>
        <Button size="sm" variant="outline" onClick={() => openCheckout("yearly")}>
          {t("account.checkout.yearly")}
        </Button>
      </div>
      <Dialog open={cycle !== null} onOpenChange={(o) => !o && closeCheckout()}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("account.checkout.title", { plan: name })}</DialogTitle>
          </DialogHeader>
          <PaymentModeNote />
          {cycle && (
            <EmbeddedCheckoutProvider
              key={cycle}
              stripe={getStripe()}
              options={{ fetchClientSecret }}
            >
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function ManageSubscriptionButton({ orgId }: { orgId: string }) {
  const { t } = useI18n();
  const portal = useServerFn(createBillingPortal);
  const [busy, setBusy] = useState(false);
  return (
    <div className="mt-4">
      <Button
        variant="outline"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const tab = window.open("", "_blank");
          // The payment page must not keep a handle on this app's window.
          if (tab) tab.opener = null;
          const r = await portal({
            data: { orgId, environment: getStripeEnvironment(), returnUrl: window.location.href },
          }).finally(() => setBusy(false));
          if ("error" in r) {
            tab?.close();
            toast.error(t("account.checkout.failed", { error: r.error }));
          } else if (tab) tab.location.href = r.url;
          else window.location.href = r.url;
        }}
      >
        {t("account.checkout.manage")}
      </Button>
      <p className="mt-2 text-xs text-muted-foreground">{t("account.checkout.manageHint")}</p>
    </div>
  );
}
