import { localHead } from "@/lib/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AccountSecurity } from "@/components/security/account-security";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft } from "lucide-react";
import { getOwnerOverview } from "@/lib/admin.functions";
import { PageHeader } from "@/components/app/status";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { CommandCenter } from "@/components/admin/command-center";
import { MfaChallenge } from "@/components/security/mfa-challenge";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    ...localHead("owner"),
    meta: [...localHead("owner").meta, { name: "robots", content: "noindex" }],
  }),
  component: Admin,
});

function Admin() {
  const fn = useServerFn(getOwnerOverview);
  const qc = useQueryClient();
  const { t } = useI18n();
  const q = useQuery({ queryKey: ["owner"], queryFn: () => fn() });
  if (q.isLoading)
    return <div className="p-10 text-sm text-muted-foreground">{t("own.loading")}</div>;
  if (q.data && !q.data.ok && q.data.error === "mfa_required")
    return <MfaChallenge onVerified={() => qc.invalidateQueries({ queryKey: ["owner"] })} />;
  // A failed read is not a refusal: say so and offer a retry instead of "no access".
  if (q.isError)
    return (
      <div className="p-10" role="alert">
        <p className="text-sm">{t("own.loadFailed")}</p>
        <Button className="mt-3" size="sm" variant="outline" onClick={() => q.refetch()}>
          {t("pg.retry")}
        </Button>
      </div>
    );
  if (!q.data?.ok)
    return (
      <div className="mx-auto max-w-xl p-6 sm:p-10">
        <OwnerSetup />
        <Link to="/app" className="mt-6 inline-block text-sm text-primary">
          {t("own.back")}
        </Link>
      </div>
    );
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link
        to="/app"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> {t("own.back")}
      </Link>
      <PageHeader title={t("cc.title")} description={t("cc.desc")} />
      <CommandCenter data={q.data} onRefresh={() => q.refetch()} />
    </div>
  );
}

/** Before the one-time appointment: lets the signed-in account ask for it. Granting happens outside the app. */
function OwnerSetup() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["owner-setup"],
    // While the named account is switching two-step verification on in the card below, notice it without a reload.
    refetchInterval: (query) =>
      query.state.data?.eligible && !query.state.data.twoStep && !query.state.data.initialized
        ? 4000
        : false,
    queryFn: async () => {
      const [state, user] = await Promise.all([
        supabase.rpc("platform_owner_setup_state"),
        supabase.auth.getUser(),
      ]);
      if (state.error) throw state.error;
      const s = state.data as {
        initialized?: boolean;
        requested?: boolean;
        eligible?: boolean;
        two_step?: boolean;
      } | null;
      return {
        initialized: s?.initialized !== false,
        requested: s?.requested === true,
        eligible: s?.eligible === true,
        twoStep: s?.two_step === true,
        email: user.data.user?.email ?? "",
      };
    },
  });
  const request = useMutation({
    mutationFn: async () => {
      const r = await supabase.rpc("request_platform_owner_initialization");
      if (r.error) throw r.error;
      return (r.data as { completed?: boolean } | null)?.completed === true;
    },
    onSuccess: (completed) => {
      // Confirmed in advance: the role is active now, so load the control center itself.
      if (completed) window.location.reload();
      else void qc.invalidateQueries({ queryKey: ["owner-setup"] });
    },
  });
  if (q.isLoading)
    return (
      <p role="status" className="text-sm">
        {t("own.loading")}
      </p>
    );
  if (q.isError)
    return (
      <div role="alert">
        <p className="text-sm">{t("own.loadFailed")}</p>
        <Button variant="outline" className="mt-3" onClick={() => q.refetch()}>
          {t("pg.retry")}
        </Button>
      </div>
    );
  // Only the one named account ever sees the request; the database refuses everyone else as well.
  if (!q.data || q.data.initialized || !q.data.eligible)
    return <p className="text-sm">{t("own.denied")}</p>;
  if (!q.data.twoStep)
    return (
      <div className="rounded-lg border border-border bg-card p-5">
        <h1 className="text-lg font-semibold">{t("own.setup.title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("own.setup.need2fa")}</p>
        <ol className="mt-4 space-y-2 text-sm">
          <li>1. {t("own.setup.step1")}</li>
          <li>2. {t("own.setup.step2")}</li>
          <li>3. {t("own.setup.step3")}</li>
        </ol>
        <div className="mt-4">
          <AccountSecurity />
        </div>
      </div>
    );
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h1 className="text-lg font-semibold">{t("own.setup.title")}</h1>
      {q.data.requested ? (
        <p className="mt-2 text-sm" role="status">
          {t("own.setup.requested", { email: q.data.email })}
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("own.setup.desc", { email: q.data.email })}
          </p>
          <Button className="mt-4" disabled={request.isPending} onClick={() => request.mutate()}>
            {t("own.setup.request")}
          </Button>
          {request.isError && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {t("own.setup.failed")}
            </p>
          )}
        </>
      )}
    </div>
  );
}
