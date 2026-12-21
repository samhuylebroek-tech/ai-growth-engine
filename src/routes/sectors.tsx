import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Briefcase,
  Dumbbell,
  Scissors,
  ShoppingBag,
  UtensilsCrossed,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/app/brand";
import { LanguagePicker } from "@/components/app/language-picker";
import { LegalLinks } from "@/components/public/legal-links";
import { useI18n, readLocale } from "@/lib/i18n";
import { pageHead } from "@/lib/page-head";
import { translate } from "@/lib/i18n/messages";

export const Route = createFileRoute("/sectors")({
  head: () => {
    const l = readLocale();
    return pageHead(translate(l, "sectors.title"), translate(l, "sectors.head.d"), "/sectors");
  },
  component: Sectors,
});

const SECTORS = [
  { key: "horeca", Icon: UtensilsCrossed },
  { key: "fitness", Icon: Dumbbell },
  { key: "beauty", Icon: Scissors },
  { key: "services", Icon: Wrench },
  { key: "webshop", Icon: ShoppingBag },
  { key: "b2b", Icon: Briefcase },
] as const;

function Sectors() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only z-50 focus:not-sr-only focus:fixed focus:bg-card focus:p-3"
      >
        {t("shell.skip")}
      </a>
      <nav className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-2 px-5 md:px-10">
        <Link to="/" aria-label="Upnova">
          <Brand nameClassName="hidden min-[430px]:block" />
        </Link>
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <LanguagePicker />
          <Button variant="outline" size="sm" asChild>
            <Link to="/auth" search={{ redirect: undefined }}>
              {t("pages.pub.signIn")}
            </Link>
          </Button>
        </div>
      </nav>
      <main id="main-content" tabIndex={-1} className="border-t border-border">
        <section className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
          <p className="section-label text-primary">{t("sectors.nav")}</p>
          <h1 className="mt-3 max-w-3xl text-4xl sm:text-5xl">{t("sectors.title")}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {t("sectors.intro")}
          </p>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SECTORS.map(({ key, Icon }) => (
              <li key={key} className="flex flex-col rounded-2xl border border-border bg-card p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h2 className="mt-5 text-xl">{t(`sectors.${key}.n`)}</h2>
                <p className="section-label mt-4">{t("sectors.goal")}</p>
                <p className="mt-1 font-medium">{t(`sectors.${key}.g`)}</p>
                <p className="section-label mt-4">{t("sectors.help")}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {t(`sectors.${key}.h`)}
                </p>
                <p className="mt-auto pt-5 text-2xs text-muted-foreground">{t("sectors.label")}</p>
              </li>
            ))}
          </ul>
          <div className="mt-12">
            <Button size="lg" className="h-auto min-h-12 whitespace-normal" asChild>
              <Link to="/auth" search={{ redirect: undefined, mode: "signup" }}>
                {t("sectors.cta")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-7 text-sm text-muted-foreground md:px-10">
        <span>© 2026 Upnova</span>
        <div className="flex gap-5">
          <Link className="py-2" to="/pricing">
            {t("pages.pub.plans")}
          </Link>
          <LegalLinks />
        </div>
      </footer>
    </div>
  );
}
