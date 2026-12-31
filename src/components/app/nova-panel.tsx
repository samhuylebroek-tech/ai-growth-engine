import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/messages";
import { useOrg } from "@/lib/org-context";
import { can } from "@/lib/permissions";
import { growthDraftKey } from "@/lib/growth-draft";
import type { NavigationDomain } from "@/lib/navigation";

/**
 * Nova as a contextual side panel: suggestions follow the current destination, and a question is handed to
 * the existing conversation page through the session-only, organization/workspace-keyed draft. No AI call is
 * made here, so nothing is charged until the user sends the question there.
 */
export function NovaPanel({
  open,
  onOpenChange,
  domain,
  pageLabel,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  domain: NavigationDomain | undefined;
  pageLabel: string | undefined;
}) {
  const { t } = useI18n();
  const o = useOrg();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const allowed = can(o.workspaceRole, "ai.use") && !!o.org && !!o.workspace;
  const suggestions = domain
    ? ([1, 2] as const).map((n) => t(`ux.nova.s.${domain}.${n}` as MessageKey))
    : [];
  const ask = (question: string) => {
    if (!o.org || !o.workspace || !question.trim()) return;
    sessionStorage.setItem(growthDraftKey(o.org.id, o.workspace.id), question.trim());
    setText("");
    onOpenChange(false);
    void navigate({ to: "/app/growth-officer" });
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-4 sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            {t("ux.nova.title")}
          </SheetTitle>
          <SheetDescription>
            {pageLabel ? t("ux.nova.context", { page: pageLabel }) : t("ux.nova.intro")}
          </SheetDescription>
        </SheetHeader>
        {!allowed ? (
          <p role="status" className="text-sm text-muted-foreground">
            {t("ux.nova.noAccess")}
          </p>
        ) : (
          <>
            {suggestions.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  {t("ux.nova.suggested")}
                </p>
                {suggestions.map((s) => (
                  <Button
                    key={s}
                    variant="outline"
                    className="h-auto w-full justify-start whitespace-normal py-2 text-left text-sm"
                    onClick={() => ask(s)}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            )}
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                ask(text);
              }}
            >
              <label htmlFor="nova-panel-question" className="text-xs font-medium">
                {t("ux.nova.own")}
              </label>
              <Textarea
                id="nova-panel-question"
                value={text}
                maxLength={2000}
                onChange={(e) => setText(e.target.value)}
                rows={4}
              />
              <p className="text-xs text-muted-foreground">{t("ux.nova.costNote")}</p>
              <Button type="submit" disabled={!text.trim()} className="w-full">
                {t("ux.nova.send")}
              </Button>
            </form>
          </>
        )}
        <Button variant="ghost" asChild className="mt-auto">
          <Link to="/app/growth-officer" onClick={() => onOpenChange(false)}>
            {t("ux.nova.history")}
          </Link>
        </Button>
      </SheetContent>
    </Sheet>
  );
}
