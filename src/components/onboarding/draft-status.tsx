import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import type { DraftStatus } from "./use-workspace-draft";
export function DraftNotice({
  status,
  save,
}: {
  status: DraftStatus;
  save: () => Promise<boolean>;
}) {
  const { t } = useI18n();
  // Routine saving is a quiet line; only a problem gets a box and the explanation.
  if (status === "saved" || status === "saving" || status === "loading")
    return (
      <p role="status" className="mb-3 text-right text-2xs text-muted-foreground">
        {t(`ux.ob.draft.${status}`)}
      </p>
    );
  return (
    <div className="mb-4 rounded-xl border border-border bg-muted/30 p-3 text-sm">
      <p role={status === "failed" || status === "conflict" ? "alert" : "status"}>
        {t(`ux.ob.draft.${status}`)}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{t("ux.ob.draft.note")}</p>
      {status === "failed" && (
        <Button variant="outline" size="sm" className="mt-2" onClick={() => void save()}>
          {t("ux.ob.draft.retry")}
        </Button>
      )}
    </div>
  );
}
