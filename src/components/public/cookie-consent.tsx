import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/lib/i18n";
import { needsAnswer, onConsentChange, readChoice, saveChoices } from "@/lib/consent";

const PURPOSES = ["analytics"] as const;
const FOCUSABLE =
  "button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex='-1'])";

export function CookieConsent() {
  const { t } = useI18n();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const policyRoute = pathname === "/privacy" || pathname === "/cookies";
  // Inside the signed-in app the settings open from the account menu, so no button floats over the work.
  const inApp = pathname.startsWith("/app") || pathname.startsWith("/admin");
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [gpc, setGpc] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const privacySignal =
      (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
    setGpc(privacySignal);
    setAnalytics(!privacySignal && readChoice("analytics") === "granted");
    void needsAnswer([...PURPOSES]).then((needed) => setOpen(needed));
    const openSettings = () => {
      setAnalytics(readChoice("analytics") === "granted");
      setSettings(true);
      setOpen(true);
    };
    window.addEventListener("ago:cookie-settings", openSettings);
    const unsubscribe = onConsentChange(() => {
      setAnalytics(readChoice("analytics") === "granted");
    });
    return () => {
      window.removeEventListener("ago:cookie-settings", openSettings);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!open || policyRoute) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const content = document.getElementById("app-content");
    const oldOverflow = document.body.style.overflow;
    if (content) content.inert = true;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() =>
      panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus(),
    );
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (item) => item.offsetParent !== null,
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      cancelAnimationFrame(frame);
      if (content) content.inert = false;
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", trap);
      previous?.focus();
    };
  }, [open, policyRoute, settings]);

  useEffect(() => {
    if (!open || !policyRoute || !panelRef.current) return;
    const panel = panelRef.current;
    const oldPadding = document.body.style.paddingBottom;
    const update = () => {
      document.body.style.paddingBottom = `${panel.getBoundingClientRect().height}px`;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(panel);
    return () => {
      observer.disconnect();
      document.body.style.paddingBottom = oldPadding;
    };
  }, [open, policyRoute, settings]);

  function choose(choice: "granted" | "denied") {
    saveChoices({ analytics: choice });
    setOpen(false);
    setSettings(false);
  }

  function saveSettings() {
    saveChoices({ analytics: gpc ? "denied" : analytics ? "granted" : "denied" });
    setOpen(false);
    setSettings(false);
  }

  return (
    <>
      {!open && !inApp && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="fixed bottom-20 right-3 z-40 h-11 w-11 rounded-full border border-border bg-background text-xs shadow-sm sm:h-9 sm:w-auto sm:rounded-md lg:bottom-4"
          aria-label={t("legal.consent.settings")}
          title={t("legal.consent.settings")}
          onClick={() => {
            setAnalytics(readChoice("analytics") === "granted");
            setSettings(true);
            setOpen(true);
          }}
        >
          <Settings2 className="sm:hidden" aria-hidden />
          <span className="hidden sm:inline">{t("legal.consent.settings")}</span>
        </Button>
      )}
      {open && !policyRoute && (
        <div className="fixed inset-0 z-50 bg-foreground/40" aria-hidden="true" />
      )}
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal={policyRoute ? undefined : true}
          aria-labelledby="cookie-consent-title"
          aria-describedby="cookie-consent-description"
          className={
            policyRoute
              ? "fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background p-5 shadow-lg"
              : "fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-background p-6 shadow-lg"
          }
        >
          <div className={policyRoute ? "mx-auto max-w-3xl" : undefined}>
            <h2 id="cookie-consent-title" className="text-xl font-semibold">
              {t("legal.consent.dialog")}
            </h2>
            <p
              id="cookie-consent-description"
              className="mt-3 text-sm leading-6 text-muted-foreground"
            >
              {t("legal.consent.description")}{" "}
              <Link to="/privacy" className="text-primary underline underline-offset-4">
                {t("legal.nav.privacy")}
              </Link>
            </p>
            {gpc && (
              <p role="status" className="mt-3 text-sm text-muted-foreground">
                {t("legal.consent.gpc")}
              </p>
            )}
            {settings ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
                  <div>
                    <h3 className="text-sm font-semibold">{t("legal.consent.necessary")}</h3>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {t("legal.consent.necessaryDesc")}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {t("legal.consent.necessary")}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
                  <div>
                    <h3 className="text-sm font-semibold">{t("legal.consent.analytics")}</h3>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {t("legal.consent.analyticsDesc")}
                    </p>
                  </div>
                  <Switch
                    aria-label={t("legal.consent.analytics")}
                    checked={!gpc && analytics}
                    disabled={gpc}
                    onCheckedChange={setAnalytics}
                  />
                </div>
                <Button type="button" className="w-full" onClick={saveSettings}>
                  {t("legal.consent.save")}
                </Button>
              </div>
            ) : (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Button type="button" onClick={() => choose("denied")}>
                  {t("legal.consent.reject")}
                </Button>
                <Button type="button" onClick={() => choose("granted")}>
                  {t("legal.consent.accept")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="sm:col-span-2"
                  onClick={() => setSettings(true)}
                >
                  {t("legal.consent.settings")}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
