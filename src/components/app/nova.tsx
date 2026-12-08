import { Link } from "@tanstack/react-router";
import { ArrowRight, Compass, MessageCircle } from "lucide-react";
import { NovaAvatar } from "@/components/app/nova-avatar";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useOrg } from "@/lib/org-context";
import { can } from "@/lib/permissions";

/** Nova's welcome on Today. Both actions reuse the existing destinations and permission checks. */
export function NovaWelcome() {
  const { t } = useI18n();
  const o = useOrg();
  const ask = can(o.workspaceRole, "ai.use");
  const explore = can(o.workspaceRole, "profile.confirm");
  return (
    <section
      className="mb-8 flex flex-col gap-5 rounded-2xl border border-primary/15 bg-accent/35 p-5 shadow-xs sm:flex-row sm:items-center sm:p-6"
      aria-labelledby="nova-welcome-title"
    >
      <NovaAvatar size="lg" />
      <div className="min-w-0 flex-1">
        <p className="section-label mb-1">{t("nova.role")}</p>
        <h2 id="nova-welcome-title" className="text-xl font-semibold">
          {t("nova.welcomeTitle")}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {t("nova.welcomeBody")}
        </p>
      </div>
      {(ask || explore) && (
        <div className="flex shrink-0 flex-wrap gap-2 sm:max-w-xs sm:justify-end">
          {ask && (
            <Button asChild>
              <Link to="/app/growth-officer">
                <MessageCircle />
                {t("nova.ask")}
              </Link>
            </Button>
          )}
          {explore && (
            <Button variant="outline" asChild>
              <Link to="/app/onboarding">
                <Compass />
                {t("nova.explore")}
                <ArrowRight />
              </Link>
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

/** A quiet guide shown above the existing onboarding flow, without changing its state or persistence. */
export function NovaGuide() {
  const { t } = useI18n();
  return (
    <div className="mx-auto mb-8 flex max-w-4xl items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs">
      <NovaAvatar decorative />
      <div>
        <p className="text-sm font-semibold">{t("nova.guideTitle")}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t("nova.guideBody")}</p>
      </div>
    </div>
  );
}
