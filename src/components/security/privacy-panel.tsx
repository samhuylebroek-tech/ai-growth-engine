import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Download, FileJson, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { deliverFile } from "@/lib/file-download";
import { useI18n } from "@/lib/i18n";
import { useOrg } from "@/lib/org-context";
import type { MessageKey } from "@/lib/i18n/messages";
import { SUPPORT_EMAIL, supportMailto } from "@/lib/legal";
import {
  cancelPrivacyRequest,
  exportMyData,
  getMyPrivacyRequests,
  requestCustomerTermination,
  requestPersonalDeletion,
} from "@/lib/privacy.functions";

export function PrivacyPanel() {
  const o = useOrg();
  return <PrivacyPanelContent key={`${o.userId}:${o.org?.id ?? ""}:${o.workspace?.id ?? ""}`} />;
}

function PrivacyPanelContent() {
  const { t, tag } = useI18n();
  const o = useOrg();
  const qc = useQueryClient();
  const exportFn = useServerFn(exportMyData);
  const personalFn = useServerFn(requestPersonalDeletion);
  const customerFn = useServerFn(requestCustomerTermination);
  const cancelFn = useServerFn(cancelPrivacyRequest);
  const [busy, setBusy] = useState<string | null>(null);
  const [download, setDownload] = useState<{
    blob: Blob;
    filename: string;
    incomplete: string[];
    complete: boolean;
  } | null>(null);
  const [confirmPersonal, setConfirmPersonal] = useState(false);
  const [confirmCustomer, setConfirmCustomer] = useState(false);
  const requests = useQuery({
    queryKey: ["privacy-requests", o.userId],
    queryFn: () => getMyPrivacyRequests(),
    retry: false,
  });

  async function prepareExport() {
    setBusy("export");
    setDownload(null);
    try {
      const result = await exportFn();
      if (!result.ok) {
        toast.error(t("legal.account.failed"));
        return;
      }
      const data = result.export;
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json;charset=utf-8",
      });
      setDownload({
        blob,
        filename: `ai-growth-engine-personal-${new Date().toISOString().slice(0, 10)}.json`,
        incomplete: [...new Set([...data.truncated, ...data.unavailable])],
        complete: data.complete,
      });
    } catch {
      toast.error(t("legal.account.failed"));
    } finally {
      setBusy(null);
    }
  }

  async function submit(scope: "personal" | "customer") {
    if (!o.org && scope === "customer") return;
    setBusy(scope);
    try {
      const result =
        scope === "personal"
          ? await personalFn({ data: { idempotencyKey: crypto.randomUUID() } })
          : await customerFn({ data: { orgId: o.org!.id, idempotencyKey: crypto.randomUUID() } });
      if (!result.ok) {
        toast.error(
          t(
            result.error === "sole_owner"
              ? "legal.account.soleOwner"
              : result.error === "not_installed"
                ? "legal.account.notInstalled"
                : "legal.account.requestFailed",
          ),
        );
        return;
      }
      setConfirmPersonal(false);
      setConfirmCustomer(false);
      toast.success(t("legal.account.requested"));
      await qc.invalidateQueries({ queryKey: ["privacy-requests"] });
    } catch {
      toast.error(t("legal.account.requestFailed"));
    } finally {
      setBusy(null);
    }
  }

  async function cancel(requestId: string) {
    setBusy(requestId);
    try {
      const result = await cancelFn({ data: { requestId } });
      if (!result.ok) {
        toast.error(t("legal.account.requestFailed"));
        return;
      }
      toast.success(t("legal.account.cancelled"));
      await qc.invalidateQueries({ queryKey: ["privacy-requests"] });
    } catch {
      toast.error(t("legal.account.requestFailed"));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="max-w-2xl space-y-10">
      <section aria-labelledby="privacy-export">
        <h2 id="privacy-export" className="flex items-center gap-2 font-semibold">
          <FileJson className="size-4" />
          {t("legal.account.exportTitle")}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {t("legal.account.exportDesc")}
        </p>
        <Button className="mt-4" variant="outline" onClick={prepareExport} disabled={busy !== null}>
          {busy === "export" ? t("legal.account.preparing") : t("legal.account.export")}
        </Button>
        {download && (
          <div className="mt-4 rounded-lg border border-border bg-surface p-4">
            {!download.complete && (
              <p role="alert" className="mb-3 text-sm text-warning">
                {t("legal.account.incomplete", { parts: download.incomplete.join(", ") })}
              </p>
            )}
            <Button
              onClick={() =>
                void deliverFile(download.blob, download.filename).catch(() =>
                  toast.error(t("legal.account.failed")),
                )
              }
            >
              <Download />
              {t("legal.account.download")}
            </Button>
          </div>
        )}
      </section>

      <section aria-labelledby="privacy-requests">
        <h2 id="privacy-requests" className="font-semibold">
          {t("legal.account.requests")}
        </h2>
        {requests.isLoading && (
          <p role="status" className="mt-3 text-sm text-muted-foreground">
            {t("legal.account.preparing")}
          </p>
        )}
        {requests.isError && (
          <p role="alert" className="mt-3 text-sm text-warning">
            {t("legal.account.loadFailed")}
          </p>
        )}
        {requests.data && !requests.data.ok && (
          <p role="status" className="mt-3 text-sm text-muted-foreground">
            {t(
              requests.data.error === "not_installed"
                ? "legal.account.notInstalled"
                : "legal.account.requestFailed",
            )}
          </p>
        )}
        {(requests.isError || (requests.data && !requests.data.ok)) && (
          <Button
            className="mt-3"
            variant="outline"
            disabled={requests.isFetching}
            onClick={() => void requests.refetch()}
          >
            {t("legal.account.retry")}
          </Button>
        )}
        {requests.data?.ok && requests.data.truncated && (
          <p role="status" className="mt-3 text-sm text-warning">
            {t("legal.account.historyLimited")}
          </p>
        )}
        {requests.data?.ok && requests.data.requests.length === 0 && (
          <p className="mt-3 text-sm text-muted-foreground">{t("legal.account.empty")}</p>
        )}
        <div className="mt-3 divide-y divide-border border-y border-border">
          {requests.data?.ok &&
            requests.data.requests.map((request) => (
              <article key={request.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-medium">
                    {t(`legal.account.scope.${request.scope}` as MessageKey)}
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    {t(`legal.account.status.${request.status}` as MessageKey)}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {t(`legal.account.explain.${request.status}` as MessageKey)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(request.requested_at).toLocaleString(tag)}
                </p>
                {request.retain_until && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {t("legal.account.retainUntil", {
                      date: new Date(request.retain_until).toLocaleDateString(tag),
                    })}
                  </p>
                )}
                {(request.status === "pending" || request.status === "retained") && (
                  <Button
                    className="mt-3"
                    size="sm"
                    variant="ghost"
                    disabled={busy !== null}
                    onClick={() => cancel(request.id)}
                  >
                    {t("legal.account.cancel")}
                  </Button>
                )}
              </article>
            ))}
        </div>
      </section>

      <section aria-labelledby="personal-deletion" className="border-t border-border pt-6">
        <h2 id="personal-deletion" className="flex items-center gap-2 font-semibold">
          <ShieldAlert className="size-4" />
          {t("legal.account.personalTitle")}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {t("legal.account.personalDesc")}
        </p>
        <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-6">
          <Checkbox
            checked={confirmPersonal}
            onCheckedChange={(checked) => setConfirmPersonal(checked === true)}
            aria-label={t("legal.account.confirmPersonal")}
          />
          <span>{t("legal.account.confirmPersonal")}</span>
        </label>
        <Button
          className="mt-4"
          variant="outline"
          disabled={!confirmPersonal || busy !== null || requests.data?.ok !== true}
          onClick={() => submit("personal")}
        >
          {t("legal.account.submitPersonal")}
        </Button>
      </section>

      {o.role === "owner" && o.org && (
        <section aria-labelledby="customer-deletion" className="border-t border-border pt-6">
          <h2 id="customer-deletion" className="font-semibold">
            {t("legal.account.customerTitle")}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {t("legal.account.customerDesc", { org: o.org.name })}
          </p>
          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-6">
            <Checkbox
              checked={confirmCustomer}
              onCheckedChange={(checked) => setConfirmCustomer(checked === true)}
              aria-label={t("legal.account.confirmCustomer", { org: o.org.name })}
            />
            <span>{t("legal.account.confirmCustomer", { org: o.org.name })}</span>
          </label>
          <Button
            className="mt-4"
            variant="destructive"
            disabled={!confirmCustomer || busy !== null || requests.data?.ok !== true}
            onClick={() => submit("customer")}
          >
            {t("legal.account.submitCustomer")}
          </Button>
        </section>
      )}
      <aside className="border-t border-border pt-6">
        <p className="text-sm leading-6 text-muted-foreground">{t("legal.account.help")}</p>
        {SUPPORT_EMAIL && (
          <a
            className="mt-2 inline-block text-sm text-primary underline underline-offset-4"
            href={supportMailto() ?? undefined}
          >
            {SUPPORT_EMAIL}
          </a>
        )}
      </aside>
    </div>
  );
}
