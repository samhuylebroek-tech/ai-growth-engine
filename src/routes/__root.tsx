import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { RouteError } from "@/components/app/route-error";

import appCss from "../styles.css?url";
import { I18nProvider, readLocale, useI18n } from "@/lib/i18n";
import { CookieConsent } from "@/components/public/cookie-consent";
import { CONSENT_DEFAULTS } from "@/lib/consent-defaults";
import { translate } from "@/lib/i18n/messages";

function NotFoundComponent() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t("ux.404.title")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("ux.404.text")}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("ux.404.home")}
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Interface language: cookie choice, else the browser language; read identically on server and client.
  beforeLoad: () => ({ locale: readLocale() }),
  head: () => ({
    scripts: [{ children: CONSENT_DEFAULTS, defer: true }],
    // Fallback metadata; each content route sets its own head(). Never add og:image or twitter:image
    // here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Upnova" },
      { name: "description", content: translate(readLocale(), "head.home.d") },
      { property: "og:title", content: "Upnova" },
      { property: "og:description", content: translate(readLocale(), "head.home.d") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "theme-color", content: "#f8fafb" },
      // Staging builds are never indexed (the server also sends X-Robots-Tag).
      ...(import.meta.env["VITE_APP_ENVIRONMENT"] === "staging"
        ? [{ name: "robots", content: "noindex, nofollow" }]
        : []),
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Inter:wght@400;500;600;700&family=Nunito+Sans:opsz,wght@6..12,400;6..12,500;6..12,600;6..12,700;6..12,800&display=swap",
      },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icons/icon-192.png" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: RouteError,
});

function RootShell({ children }: { children: ReactNode }) {
  const { locale } = Route.useRouteContext();
  const staging = import.meta.env["VITE_APP_ENVIRONMENT"] === "staging";
  const stagingLabel =
    locale === "nl"
      ? "STAGING · Alleen QA-testgegevens · Geen productie"
      : locale === "fr"
        ? "STAGING · Données de test QA uniquement · Pas de production"
        : "STAGING · QA test data only · Not production";
  return (
    <html lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body className={staging ? "pt-10" : undefined}>
        {staging && (
          <div
            role="status"
            className="fixed inset-x-0 top-0 z-[100] flex h-10 items-center justify-center border-b border-border bg-warning px-3 text-center text-xs font-semibold text-warning-foreground"
          >
            {stagingLabel}
          </div>
        )}
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient, locale } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    // The redesigned app starts light; a new explicit choice can still enable dark mode.
    const theme = localStorage.getItem("ago.theme.v2") ?? "light";
    document.documentElement.classList.toggle("dark", theme === "dark");
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider locale={locale}>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <div id="app-content">
          <Outlet />
        </div>
        <CookieConsent />
        <Toaster />
      </I18nProvider>
    </QueryClientProvider>
  );
}
