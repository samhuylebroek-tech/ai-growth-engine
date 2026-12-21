import { localHead } from "@/lib/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft } from "lucide-react";
import { getOwnerOverview } from "@/lib/admin.functions";
import { PageHeader } from "@/components/app/status";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { CommandCenter } from "@/components/admin/command-center";
import { MfaChallenge } from "@/components/security/mfa-challenge";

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
      <div className="p-10">
        <p className="text-sm">{t("own.denied")}</p>
        <Link to="/app" className="text-sm text-primary">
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
