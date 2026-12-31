import { Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Handshake, Megaphone, Plug } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const ITEMS = [
  { key: "campaigns", to: "/app/campaigns", Icon: Megaphone },
  { key: "leads", to: "/app/leads", Icon: Handshake },
  { key: "results", to: "/app/costs", Icon: BarChart3 },
  { key: "sources", to: "/app/integrations", Icon: Plug },
] as const;

/** Today stays small; these are the parts a business adds once the first step is done. */
export function HomeExtend() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="home-extend-title" className="mt-10">
      <h2 id="home-extend-title" className="text-base font-semibold">
        {t("gx.extend.title")}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("gx.extend.text")}</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {ITEMS.map(({ key, to, Icon }) => (
          <li key={key}>
            <Link
              to={to}
              className="group flex h-full min-h-11 items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{t(`gx.extend.${key}.t`)}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                  {t(`gx.extend.${key}.d`)}
                </span>
              </span>
              <ArrowRight
                className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
