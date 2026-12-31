import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "@tanstack/react-router";
import { useState, type RefObject } from "react";
import {
  ChevronDown,
  Cookie,
  Plug,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  Moon,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Wrench,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Brand } from "@/components/app/brand";
import { NAVIGATION, primaryNavigation, navigationPageKey } from "@/lib/navigation";
import { useI18n } from "@/lib/i18n";
import { LOCALES, LOCALE_NAME } from "@/lib/i18n/messages";
import type { useOrg } from "@/lib/org-context";

type Props = {
  drawerRef: RefObject<HTMLElement | null>;
  open: boolean;
  desktop: boolean;
  collapsed: boolean;
  activeDomain: string | undefined;
  activeGroup: string | undefined;
  isAt: (to: string) => boolean;
  org: ReturnType<typeof useOrg>;
  roleText: string;
  onClose: () => void;
  onToggleCollapsed: () => void;
  onSearch: () => void;
  onNova: () => void;
  onSignOut: () => void;
};

type NavItem = { to: (typeof NAVIGATION)[number]["items"][number]["to"] };
function pagesOf(names: readonly string[]): NavItem[] {
  return NAVIGATION.filter((g) => names.includes(g.group)).flatMap((g): NavItem[] => [...g.items]);
}

const ITEM =
  "flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring";

/** The one app menu: full (logo + name + pages) or collapsed to logo and icons. */
export function AppSidebar(p: Props) {
  const { t, locale, setLocale } = useI18n();
  // This only exposes the setup link; /admin and every server read still enforce owner access.
  const ownerSetup = useQuery({
    queryKey: ["owner-setup-navigation", p.org.userId],
    enabled: !!p.org.userId && !p.org.isPlatformStaff,
    staleTime: 60000,
    queryFn: async () => {
      const result = await supabase.rpc("platform_owner_setup_state");
      if (result.error) throw result.error;
      return (result.data as { eligible?: boolean } | null)?.eligible === true;
    },
  });
  const mini = p.collapsed && p.desktop;
  const [expanded, setExpanded] = useState<string | null>(null);
  const close = () => {
    if (!p.desktop) p.onClose();
  };
  const tip = (label: string) => (mini ? { title: label, "aria-label": label } : {});
  return (
    <aside
      ref={p.drawerRef}
      inert={!p.open && !p.desktop}
      aria-label={t("pages.sh.mainNav")}
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[transform,width] duration-200 lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0",
        mini ? "w-[72px]" : "w-[272px]",
        p.open ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center",
          mini ? "justify-center px-2" : "justify-between px-4",
        )}
      >
        <Link to="/app/overview" aria-label="Upnova" onClick={close} className="rounded-xl">
          <Brand
            className="text-sm"
            markClassName="bg-sidebar-primary text-sidebar-primary-foreground"
            nameClassName={mini ? "sr-only" : "text-sidebar-foreground"}
          />
        </Link>
        {!p.desktop && (
          <button
            type="button"
            className={cn(ITEM, "w-9 justify-center px-0")}
            onClick={p.onClose}
            aria-label={t("shell.closeMenu")}
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {!mini && (
        <div className="mx-3 mb-2 rounded-xl border border-sidebar-border px-3 py-2.5 text-xs">
          <p className="truncate font-medium text-sidebar-foreground">
            {p.org.workspace?.name ?? t("shell.noWorkspace")}
          </p>
          {p.org.org?.name !== p.org.workspace?.name && (
            <p className="mt-0.5 truncate text-sidebar-muted">{p.org.org?.name}</p>
          )}
        </div>
      )}

      <div className={cn("space-y-0.5 px-3", mini && "px-2")}>
        <button
          type="button"
          onClick={() => {
            close();
            p.onSearch();
          }}
          className={cn(ITEM, mini && "justify-center px-0")}
          {...tip(t("shell.searchActions"))}
        >
          <Search className="size-4 shrink-0 text-sidebar-muted" />
          {!mini && <span className="flex-1 text-left">{t("shell.searchShort")}</span>}
          {!mini && (
            <kbd className="rounded border border-sidebar-border px-1.5 text-2xs text-sidebar-muted">
              ⌘K
            </kbd>
          )}
        </button>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            close();
            p.onNova();
          }}
          className={cn(ITEM, mini && "justify-center px-0")}
          {...tip(t("ux.nova.title"))}
        >
          <Sparkles className="size-4 shrink-0 text-sidebar-primary" />
          {!mini && <span>{t("ux.nova.title")}</span>}
        </button>
      </div>

      <nav
        className={cn(
          "mt-3 flex-1 overflow-y-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          mini ? "px-2" : "px-3",
        )}
      >
        {primaryNavigation.map((d) => {
          const active = p.activeDomain === d.domain;
          const items = pagesOf(d.groups);
          const label = t(`ux.dest.${d.domain}`);
          if (mini)
            return (
              <Link
                key={d.domain}
                to={d.to}
                aria-current={active ? "location" : undefined}
                className={cn(
                  ITEM,
                  "mb-1 h-10 justify-center px-0",
                  active && "bg-sidebar-accent text-sidebar-foreground",
                )}
                title={label}
                aria-label={label}
              >
                <d.icon
                  className={cn(
                    "size-[18px]",
                    active ? "text-sidebar-primary" : "text-sidebar-muted",
                  )}
                />
              </Link>
            );
          return (
            <div key={d.domain} className="mb-0.5">
              <Link
                to={d.to}
                onClick={close}
                aria-current={active ? "location" : undefined}
                className={cn(
                  ITEM,
                  "h-10 font-medium",
                  active && "bg-sidebar-accent text-sidebar-foreground",
                )}
              >
                <d.icon
                  className={cn(
                    "size-[18px] shrink-0",
                    active ? "text-sidebar-primary" : "text-sidebar-muted",
                  )}
                />
                <span className="truncate">{label}</span>
              </Link>
              {active && items.length > 1 && (
                <button
                  type="button"
                  className={cn(ITEM, "pl-10 text-xs text-sidebar-muted")}
                  aria-expanded={expanded === d.domain}
                  aria-controls={`nav-pages-${d.domain}`}
                  onClick={() => setExpanded(expanded === d.domain ? null : d.domain)}
                >
                  <span className="flex-1 text-left">{t("gx.nav.pages", { name: label })}</span>
                  <ChevronDown
                    className={cn("size-4 shrink-0", expanded === d.domain && "rotate-180")}
                    aria-hidden
                  />
                </button>
              )}
              {active && expanded === d.domain && items.length > 1 && (
                <ul
                  id={`nav-pages-${d.domain}`}
                  className="my-1 ml-[19px] space-y-0.5 border-l border-sidebar-border pl-2"
                >
                  {items.map((it) => {
                    const here = p.isAt(it.to);
                    return (
                      <li key={it.to}>
                        <Link
                          to={it.to}
                          onClick={close}
                          aria-current={here ? "page" : undefined}
                          className={cn(
                            ITEM,
                            "min-h-8 text-[13px]",
                            here && "font-medium text-sidebar-primary",
                          )}
                        >
                          <span className="truncate">{t(navigationPageKey(it.to))}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
        {!mini && (
          <Link
            to="/app/integrations"
            onClick={close}
            className={cn(ITEM, "mb-4 mt-5 border-t border-sidebar-border pt-3")}
          >
            <Plug className="size-4 shrink-0 text-sidebar-muted" aria-hidden />
            <span>{t("gx.nav.connect")}</span>
          </Link>
        )}
        {!mini && p.activeGroup === "Organization" && (
          <div className="mb-4">
            <p className="mb-1 px-2.5 text-2xs font-semibold uppercase tracking-wider text-sidebar-muted">
              {t("lead.domain.settings")}
            </p>
            <ul className="space-y-0.5">
              {pagesOf(["Organization"]).map((it) => (
                <li key={it.to}>
                  <Link
                    to={it.to}
                    onClick={close}
                    aria-current={p.isAt(it.to) ? "page" : undefined}
                    className={cn(
                      ITEM,
                      "pl-8",
                      p.isAt(it.to) && "bg-sidebar-accent font-medium text-sidebar-foreground",
                    )}
                  >
                    <span className="truncate">{t(navigationPageKey(it.to))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {!mini && (p.activeGroup === "Expert" || p.activeGroup === "ExpertResults") && (
          <div className="mb-4">
            <p className="mb-1 px-2.5 text-2xs font-semibold uppercase tracking-wider text-sidebar-muted">
              {t("ux.expert")}
            </p>
            <ul className="space-y-0.5">
              {pagesOf(["Expert", "ExpertResults"]).map((it) => (
                <li key={it.to}>
                  <Link
                    to={it.to}
                    onClick={close}
                    aria-current={p.isAt(it.to) ? "page" : undefined}
                    className={cn(
                      ITEM,
                      "pl-8",
                      p.isAt(it.to) && "bg-sidebar-accent font-medium text-sidebar-foreground",
                    )}
                  >
                    <span className="truncate">{t(navigationPageKey(it.to))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>

      <div
        className={cn(
          "flex items-center gap-1 border-t border-sidebar-border py-3",
          mini ? "flex-col px-2" : "px-3",
        )}
      >
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              ITEM,
              "min-h-11 min-w-0 flex-1",
              mini && "w-full flex-none justify-center px-0",
            )}
            aria-label={t("shell.account")}
            title={mini ? p.org.email : undefined}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
              {p.org.email.slice(0, 1).toUpperCase()}
            </span>
            {!mini && (
              <span className="min-w-0 text-left">
                <span className="block truncate text-xs font-medium text-sidebar-foreground">
                  {p.org.email}
                </span>
                <span className="block truncate text-2xs text-sidebar-muted">{p.roleText}</span>
              </span>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-60">
            <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
              {p.org.email}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/app/settings" onClick={close}>
                <Settings className="size-4" /> {t("lead.domain.settings")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/app/projects" onClick={close}>
                <Wrench className="size-4" /> {t("ux.expert")}
              </Link>
            </DropdownMenuItem>
            {(p.org.isPlatformStaff || ownerSetup.data === true) && (
              <DropdownMenuItem asChild>
                <Link to="/admin">
                  <Shield className="size-4" /> {t("shell.ownerCenter")}
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                const dark = document.documentElement.classList.toggle("dark");
                localStorage.setItem("ago.theme.v2", dark ? "dark" : "light");
              }}
            >
              <Sun className="hidden size-4 dark:block" />
              <Moon className="size-4 dark:hidden" /> {t("shell.theme")}
            </DropdownMenuItem>
            <DropdownMenuLabel className="pb-0 text-2xs font-normal text-muted-foreground">
              {t("shell.language")}
            </DropdownMenuLabel>
            <div className="flex gap-1 px-2 pb-1.5 pt-1">
              {LOCALES.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={locale === l}
                  onClick={() => setLocale(l)}
                  className={cn(
                    "rounded-md border px-2 py-1 text-xs",
                    locale === l
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border",
                  )}
                  title={LOCALE_NAME[l]}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <DropdownMenuItem
              onSelect={() => window.dispatchEvent(new Event("ago:cookie-settings"))}
            >
              <Cookie className="size-4" /> {t("legal.consent.settings")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={p.onSignOut}>
              <LogOut className="size-4" /> {t("shell.signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {p.desktop && (
          <button
            type="button"
            className={cn(ITEM, "w-9 shrink-0 justify-center px-0")}
            onClick={p.onToggleCollapsed}
            aria-expanded={!p.collapsed}
            aria-label={p.collapsed ? t("ux.sidebar.expand") : t("ux.sidebar.collapse")}
            title={p.collapsed ? t("ux.sidebar.expand") : t("ux.sidebar.collapse")}
          >
            {p.collapsed ? (
              <ChevronsRight className="size-4" />
            ) : (
              <ChevronsLeft className="size-4" />
            )}
          </button>
        )}
      </div>
    </aside>
  );
}
