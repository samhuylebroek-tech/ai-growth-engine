import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/messages";

/** A failed read is unknown data, never proof that a connection, history or metric is absent. */
export function IntegrationReadState({
  loading,
  error,
  message,
  onRetry,
}: {
  loading: boolean;
  error: boolean;
  message: MessageKey;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  if (loading)
    return (
      <p role="status" className="mb-4 text-xs text-muted-foreground">
        {t("pages.int.loading")}
      </p>
    );
  if (error)
    return (
      <div
        role="alert"
        className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive"
      >
        <p>{t(message)}</p>
        <Button
          variant="link"
          size="sm"
          className="mt-1 h-auto px-0 text-destructive"
          onClick={onRetry}
        >
          {t("pages.int.retry")}
        </Button>
      </div>
    );
  return null;
}
