import { Link } from "@tanstack/react-router";
import { Building2, Eye, FileText, Search, Users } from "lucide-react";
import { useI18n } from "@/lib/i18n";

/** Company brain entry: the places where Upnova learns about the business, all starting points for Nova. */
export function BrainMap() {
  const { t } = useI18n();
  const cards = [
    {
      to: "/app/onboarding",
      icon: Building2,
      title: t("ux.brain.basics"),
      body: t("ux.brain.basicsBody"),
    },
    {
      to: "/app/onboarding",
      icon: Users,
      title: t("ux.brain.audience"),
      body: t("ux.brain.audienceBody"),
    },
    {
      to: "/app/documents",
      icon: FileText,
      title: t("ux.brain.docs"),
      body: t("ux.brain.docsBody"),
    },
    {
      to: "/app/competitors",
      icon: Eye,
      title: t("ux.brain.market"),
      body: t("ux.brain.marketBody"),
    },
    { to: "/app/seo", icon: Search, title: t("ux.brain.site"), body: t("ux.brain.siteBody") },
  ] as const;
  return (
    <section
      aria-labelledby="brain-title"
      className="mb-8 rounded-2xl border border-border bg-card p-5 md:p-6"
    >
      <h2 id="brain-title" className="font-display text-lg font-semibold">
        {t("ux.brain.title")}
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{t("ux.brain.intro")}</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((c) => (
          <li key={c.title}>
            <Link
              to={c.to}
              className="flex h-full flex-col gap-2 rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <c.icon className="size-5 text-primary" aria-hidden />
              <span className="text-sm font-medium">{c.title}</span>
              <span className="text-xs text-muted-foreground">{c.body}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
