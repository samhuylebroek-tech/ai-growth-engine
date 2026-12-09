import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

/** Shared by desktop and mobile so a failed history read never looks like an empty history. */
export function ConversationHistoryStatus({
  loading,
  error,
  empty,
  onRetry,
}: {
  loading: boolean;
  error: boolean;
  empty: boolean;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  if (loading)
    return (
      <p role="status" className="mt-2 text-xs text-muted-foreground">
        {t("officer.loadingHistory")}
      </p>
    );
  if (error)
    return (
      <p role="alert" className="mt-2 text-xs text-destructive">
        {t("officer.historyFailed")}{" "}
        <Button variant="link" size="sm" className="h-auto px-1 text-destructive" onClick={onRetry}>
          {t("officer.retry")}
        </Button>
      </p>
    );
  if (empty)
    return <p className="mt-2 text-xs text-muted-foreground">{t("officer.noConversations")}</p>;
  return null;
}
