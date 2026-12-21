import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { selectGoogleIntegration, cancelGoogleIntegration } from "@/lib/integrations.functions";
import type { GoogleSelection } from "@/lib/integrations/google-properties";

export function GooglePropertyPicker({
  selection,
  onSaved,
  onCancel,
}: {
  selection: GoogleSelection;
  onSaved: (status: string) => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const save = useServerFn(selectGoogleIntegration),
    cancel = useServerFn(cancelGoogleIntegration);
  const [property, setProperty] = useState(""); // no default: never choose an account on the customer's behalf
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !property) return;
    setBusy(true);
    setError(null);
    try {
      const result = await save({
        data: { workspaceId: selection.workspaceId, connector: selection.connector, property },
      });
      if (result.ok) onSaved(result.data.status);
      else setError(result.error);
    } catch {
      setError(t("pages.int.g.failed"));
    } finally {
      setBusy(false);
    }
  }
  async function close() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await cancel({
        data: { workspaceId: selection.workspaceId, connector: selection.connector },
      });
      if (result.ok) onCancel();
      else setError(result.error);
    } catch {
      setError(t("pages.int.g.failed"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="min-w-0 space-y-3 rounded-md border border-border p-3">
      <p>{t("pages.int.g.chooseNote")}</p>
      {selection.properties.length === 0 ? (
        <p role="status">{t("pages.int.g.noProperties")}</p>
      ) : (
        <label className="block min-w-0">
          {t("pages.int.g.choose")}
          <select
            className="mt-1 h-11 w-full min-w-0 max-w-full rounded-md border border-border bg-background px-2 text-foreground"
            value={property}
            onChange={(e) => setProperty(e.target.value)}
            disabled={busy}
            required
          >
            <option value="">{t("pages.int.g.choosePlaceholder")}</option>
            {selection.properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label === p.id ? p.id : `${p.label} (${p.id})`}
              </option>
            ))}
          </select>
        </label>
      )}
      {error && (
        <p role="alert" className="break-words text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={busy || !property}>
          {t("pages.int.g.saveSelection")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => void close()}
        >
          {t("pages.int.g.cancelSelection")}
        </Button>
      </div>
    </form>
  );
}
