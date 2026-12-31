import { useI18n } from "@/lib/i18n";
import { localHead } from "@/lib/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/invite/$token")({
  head: () => ({
    ...localHead("invite"),
    meta: [...localHead("invite").meta, { name: "robots", content: "noindex" }],
  }),
  component: AcceptInvite,
});

function AcceptInvite() {
  const { token } = Route.useParams();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  async function accept() {
    setBusy(true);
    const { data, error } = await supabase.rpc("accept_invitation", { _token: token });
    setBusy(false);
    if (error) {
      const m = error.message.toLowerCase();
      console.error(`[invitation] ${error.message}`);
      toast.error(
        m.includes("different email")
          ? t("ux.inv.other")
          : m.includes("confirm your email")
            ? t("ux.inv.confirm")
            : m.includes("entitlement") || m.includes("plan")
              ? t("ux.inv.plan")
              : m.includes("seat")
                ? t("ux.inv.seats")
                : m.includes("invalid") || m.includes("expired") || m.includes("not found")
                  ? t("ux.inv.invalid")
                  : t("ux.inv.failed"),
      );
      return;
    }
    localStorage.setItem("ago.org", data as string);
    localStorage.removeItem("ago.ws");
    toast.success(t("ux.inv.done"));
    navigate({ to: "/app" });
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-7 text-center">
        <h1 className="text-xl font-bold">{t("ux.inv.title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("ux.inv.text")}</p>
        <Button className="mt-6 w-full" onClick={accept} disabled={busy}>
          {t("ux.inv.accept")}
        </Button>
      </div>
    </div>
  );
}
