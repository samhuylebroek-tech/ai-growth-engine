import { Link } from "@tanstack/react-router";
import { Brand } from "@/components/app/brand";
import { LanguagePicker } from "@/components/app/language-picker";
import { LegalLinks } from "@/components/public/legal-links";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/messages";
import { LEGAL_PROVIDER, SUPPORT_EMAIL, supportMailto } from "@/lib/legal";

export type LegalKind = "privacy" | "cookies" | "terms";

type Section = { title: MessageKey; paragraphs: readonly MessageKey[] };

const SECTIONS: Record<LegalKind, readonly Section[]> = {
  privacy: [
    { title: "legal.p.controller.t", paragraphs: ["legal.p.controller.d"] },
    { title: "legal.p.data.t", paragraphs: ["legal.p.data.d"] },
    { title: "legal.p.use.t", paragraphs: ["legal.p.use.d"] },
    { title: "legal.p.basis.t", paragraphs: ["legal.p.basis.d"] },
    { title: "legal.p.ai.t", paragraphs: ["legal.p.ai.d"] },
    { title: "legal.p.share.t", paragraphs: ["legal.p.share.d"] },
    {
      title: "legal.p.analytics.t",
      paragraphs: [
        "legal.p.analytics.d",
        "legal.p.analytics.items",
        "legal.p.analytics.when",
        "legal.p.analytics.basic",
      ],
    },
    { title: "legal.p.hosting.t", paragraphs: ["legal.p.hosting.d"] },
    { title: "legal.p.retention.t", paragraphs: ["legal.p.retention.d"] },
    { title: "legal.p.rights.t", paragraphs: ["legal.p.rights.d"] },
    { title: "legal.p.security.t", paragraphs: ["legal.p.security.d"] },
    { title: "legal.p.transfer.t", paragraphs: ["legal.p.transfer.d"] },
    { title: "legal.p.contact.t", paragraphs: ["legal.p.contact.d"] },
  ],
  cookies: [
    { title: "legal.c.necessary.t", paragraphs: ["legal.c.necessary.d"] },
    { title: "legal.c.hosting.t", paragraphs: ["legal.c.hosting.d"] },
    { title: "legal.c.analytics.t", paragraphs: ["legal.c.analytics.d"] },
    { title: "legal.c.choice.t", paragraphs: ["legal.c.choice.d"] },
    { title: "legal.c.other.t", paragraphs: ["legal.c.other.d"] },
  ],
  terms: [
    { title: "legal.t.service.t", paragraphs: ["legal.t.service.d"] },
    { title: "legal.t.account.t", paragraphs: ["legal.t.account.d"] },
    { title: "legal.t.content.t", paragraphs: ["legal.t.content.d"] },
    { title: "legal.t.ai.t", paragraphs: ["legal.t.ai.d"] },
    { title: "legal.t.approval.t", paragraphs: ["legal.t.approval.d"] },
    { title: "legal.t.results.t", paragraphs: ["legal.t.results.d"] },
    { title: "legal.t.billing.t", paragraphs: ["legal.t.billing.d"] },
    { title: "legal.t.acceptable.t", paragraphs: ["legal.t.acceptable.d"] },
    { title: "legal.t.availability.t", paragraphs: ["legal.t.availability.d"] },
    { title: "legal.t.liability.t", paragraphs: ["legal.t.liability.d"] },
    { title: "legal.t.end.t", paragraphs: ["legal.t.end.d"] },
    { title: "legal.t.contact.t", paragraphs: ["legal.t.contact.d"] },
  ],
};

const TITLE: Record<LegalKind, MessageKey> = {
  privacy: "legal.p.title",
  cookies: "legal.c.title",
  terms: "legal.t.title",
};
const INTRO: Record<LegalKind, MessageKey> = {
  privacy: "legal.p.intro",
  cookies: "legal.c.intro",
  terms: "legal.t.intro",
};

export function LegalDocument({ kind }: { kind: LegalKind }) {
  const { t } = useI18n();
  const mailto = supportMailto();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only z-50 focus:not-sr-only focus:fixed focus:bg-card focus:p-3"
      >
        {t("shell.skip")}
      </a>
      <nav
        aria-label={t("pages.sh.mainNav")}
        className="mx-auto flex min-h-20 max-w-5xl items-center justify-between gap-3 px-5 md:px-8"
      >
        <Link to="/" aria-label="Upnova">
          <Brand />
        </Link>
        <LanguagePicker />
      </nav>
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-3xl px-5 pb-20 pt-10 md:px-8 md:pt-14"
      >
        <p className="section-label">{LEGAL_PROVIDER} · Upnova</p>
        <h1 className="mt-4 hyphens-auto break-words text-3xl font-medium sm:text-5xl">
          {t(TITLE[kind])}
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">{t("legal.version")}</p>
        <p className="mt-7 text-base leading-8 text-muted-foreground">{t(INTRO[kind])}</p>
        <div className="mt-10 space-y-10">
          {SECTIONS[kind].map((section) => (
            <section
              key={section.title}
              aria-labelledby={section.title}
              className="border-t border-border pt-6"
            >
              <h2 id={section.title} className="text-2xl font-semibold">
                {t(section.title)}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-4 text-sm leading-7 text-muted-foreground">
                  {t(paragraph)}
                </p>
              ))}
              {section.title === "legal.p.analytics.t" && (
                <p className="mt-4 text-sm leading-7">
                  <a
                    className="text-primary underline underline-offset-4"
                    href="https://lovable.dev/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("legal.p.analytics.link")}
                  </a>
                </p>
              )}
            </section>
          ))}
        </div>
        {kind === "cookies" && (
          <Button
            type="button"
            variant="outline"
            className="mt-8"
            onClick={() => window.dispatchEvent(new Event("ago:cookie-settings"))}
          >
            {t("legal.c.manage")}
          </Button>
        )}
        <aside
          className="mt-12 rounded-xl border border-border bg-surface p-5"
          aria-label={t("legal.t.contact.t")}
        >
          <h2 className="text-lg font-semibold">{t("legal.t.contact.t")}</h2>
          {mailto && SUPPORT_EMAIL ? (
            <a
              href={mailto}
              className="mt-3 inline-block text-sm text-primary underline underline-offset-4"
            >
              {SUPPORT_EMAIL}
            </a>
          ) : (
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {t("legal.support.unconfigured")}
            </p>
          )}
          <p className="mt-3 text-sm text-muted-foreground">{LEGAL_PROVIDER}</p>
        </aside>
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-sm text-muted-foreground md:px-8">
          <Link to="/" className="py-2">
            {t("legal.back")}
          </Link>
          <LegalLinks />
        </div>
      </footer>
    </div>
  );
}
