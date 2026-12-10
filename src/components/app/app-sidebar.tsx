import { Link } from "@tanstack/react-router";
import type { RefObject } from "react";
import {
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
import { Brand } from "@/components/app/brand";
import { NAVIGATION, primaryNavigation, navigationPageKey } from "@/lib/navigation";
import { useI18n } from "@/lib/i18n";
import { LOCALES, LOCALE_NAME, isLocale } from "@/lib/i18n/messages";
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
  "flex min-h-9 w-full items-center gap-3 rounded-lg px-2.5 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring";

/** The one app menu: full (logo + name + pages) or collapsed to logo and icons. */
export function AppSidebar(p: Props) {
  const { t, locale, setLocale } = useI18n();
  const mini = p.collapsed && p.desktop;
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
          <p className="mt-0.5 truncate text-sidebar-muted">{p.org.org?.name}</p>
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

      <nav className={cn("mt-3 flex-1 overflow-y-auto pb-4", mini ? "px-2" : "px-3")}>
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
            <div key={d.domain} className="mb-4">
              <p className="mb-1 flex items-center gap-2 px-2.5 text-2xs font-semibold uppercase tracking-wider text-sidebar-muted">
                <d.icon className={cn("size-3.5", active && "text-sidebar-primary")} />
                {label}
              </p>
              <ul className="space-y-0.5">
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
                          "pl-8",
                          here && "bg-sidebar-accent font-medium text-sidebar-foreground",
                        )}
                      >
                        <span className="truncate">{t(navigationPageKey(it.to))}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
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
        className={cn("space-y-0.5 border-t border-sidebar-border py-3", mini ? "px-2" : "px-3")}
      >
        <Link
          to="/app/settings"
          onClick={close}
          className={cn(
            ITEM,
            mini && "justify-center px-0",
            p.activeGroup === "Organization" && "bg-sidebar-accent text-sidebar-foreground",
          )}
          {...tip(t("lead.domain.settings"))}
        >
          <Settings className="size-4 shrink-0 text-sidebar-muted" />
          {!mini && <span>{t("lead.domain.settings")}</span>}
        </Link>
        <Link
          to="/app/projects"
          onClick={close}
          className={cn(ITEM, mini && "justify-center px-0")}
          {...tip(t("ux.expert"))}
        >
          <Wrench className="size-4 shrink-0 text-sidebar-muted" />
          {!mini && <span>{t("ux.expert")}</span>}
        </Link>
        {p.org.isPlatformStaff && (
          <Link
            to="/admin"
            className={cn(ITEM, mini && "justify-center px-0")}
            {...tip(t("shell.ownerCenter"))}
          >
            <Shield className="size-4 shrink-0 text-sidebar-muted" />
            {!mini && <span>{t("shell.ownerCenter")}</span>}
          </Link>
        )}
        {!mini && (
          <div className="mt-2 flex items-center gap-2 px-2.5 py-1.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
              {p.org.email.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium">{p.org.email}</p>
              <p className="mt-0.5 truncate text-2xs text-sidebar-muted">{p.roleText}</p>
            </div>
          </div>
        )}
        {!mini && (
          <select
            aria-label={t("shell.language")}
            value={locale}
            onChange={(e) => {
              if (isLocale(e.target.value)) setLocale(e.target.value);
            }}
            className="mx-2.5 mt-1 h-8 w-[calc(100%-1.25rem)] rounded-md border border-sidebar-border bg-sidebar px-1.5 text-xs text-sidebar-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            {LOCALES.map((l) => (
              <option key={l} value={l}>
                {LOCALE_NAME[l]}
              </option>
            ))}
          </select>
        )}
        <div
          className={cn(
            "flex pt-1",
            mini ? "flex-col items-center gap-0.5" : "items-center justify-between",
          )}
        >
          <button
            type="button"
            onClick={p.onSignOut}
            className={cn(ITEM, "w-auto", mini && "w-full justify-center px-0")}
            {...tip(t("shell.signOut"))}
          >
            <LogOut className="size-4 shrink-0 text-sidebar-muted" />
            {!mini && <span className="text-xs">{t("shell.signOut")}</span>}
          </button>
          <div className={cn("flex", mini && "flex-col")}>
            <button
              type="button"
              className={cn(ITEM, "w-9 justify-center px-0")}
              aria-label={t("shell.theme")}
              title={t("shell.theme")}
              onClick={() => {
                const dark = document.documentElement.classList.toggle("dark");
                localStorage.setItem("ago.theme", dark ? "dark" : "light");
              }}
            >
              <Sun className="hidden size-4 dark:block" />
              <Moon className="size-4 dark:hidden" />
            </button>
            {p.desktop && (
              <button
                type="button"
                className={cn(ITEM, "w-9 justify-center px-0")}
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
        </div>
      </div>
    </aside>
  );
}
