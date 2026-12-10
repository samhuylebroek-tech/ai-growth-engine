import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Shield,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Search,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Building2,
  Wrench,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { OrgProvider, useOrg } from "@/lib/org-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  FALLBACK_GROUP,
  NAVIGATION,
  primaryNavigation,
  navigationDomain,
  navigationGroupKey,
  navigationPageKey,
} from "@/lib/navigation";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { localHead } from "@/lib/page-head";
import { WorkspaceContext, WorkspaceTools } from "@/components/app/workspace-tools";
import { searchWorkspace, type WorkspaceSearchHit } from "@/lib/workspace-search";
import { useI18n } from "@/lib/i18n";
import { LOCALES, LOCALE_NAME, MESSAGES, isLocale, type MessageKey } from "@/lib/i18n/messages";
import { browserEnvironment } from "@/lib/environment";
import { useGuidedData } from "@/components/onboarding/guided";
import { needsFirstSetup } from "@/lib/onboarding/entry";
import { can } from "@/lib/permissions";
import { Brand } from "@/components/app/brand";
import { NovaPanel } from "@/components/app/nova-panel";

export const Route = createFileRoute("/_authenticated/app")({
  head: () => localHead("workspace"),
  component: () => (
    <OrgProvider>
      <Shell />
    </OrgProvider>
  ),
});

function Shell() {
  const { t, locale, setLocale } = useI18n();
  const roleLabel = (r: string) =>
    `settings.role.${r}` in MESSAGES.en ? t(`settings.role.${r}` as MessageKey) : r;
  const kindLabel = (k: string) =>
    `pages.sh.kind.${k}` in MESSAGES.en
      ? t(`pages.sh.kind.${k}` as MessageKey)
      : k.replaceAll("_", " ");
  const navLabel = (to: string) => t(navigationPageKey(to));
  const groupLabel = (g: string) => t(navigationGroupKey(g));
  const staging = browserEnvironment(import.meta.env["VITE_APP_ENVIRONMENT"]) === "staging";
  const o = useOrg();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const setup = useGuidedData();
  const firstSetup = needsFirstSetup({
    path,
    loaded: setup.isSuccess,
    complete: setup.data?.complete ?? false,
    completedAt: setup.data?.profile?.onboarding_completed_at,
    canConfirm: can(o.workspaceRole, "profile.confirm"),
  });
  useEffect(() => {
    if (firstSetup) void navigate({ to: "/app/onboarding", replace: true });
  }, [firstSetup, navigate]);
  // Detail pages (e.g. /app/performance/<id>) belong to their parent destination.
  const isAt = (to: string) => to === path || (to !== "/app" && path.startsWith(`${to}/`));
  const group =
    NAVIGATION.find((g) => g.items.some((it) => isAt(it.to))) ??
    NAVIGATION.find((g) => g.group === FALLBACK_GROUP);
  const current = group?.items.find((it) => isAt(it.to));
  const domain = navigationDomain(group?.group);
  const contextualGroups = NAVIGATION.filter((g) =>
    domain?.groups.some((name) => name === g.group),
  );
  const [open, setOpen] = useState(false);
  const [nova, setNova] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const media = matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!open || desktop) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const drawer = drawerRef.current;
    if (!drawer) return;
    const targets = () =>
      Array.from(
        drawer.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),select,input"),
      ).filter((node) => node.getClientRects().length > 0);
    targets()[0]?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const nodes = targets();
      const first = nodes[0],
        last = nodes.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    drawer.addEventListener("keydown", trap);
    return () => {
      drawer.removeEventListener("keydown", trap);
      previous?.focus();
    };
  }, [open, desktop]);
  const tabsRef = useRef<HTMLElement>(null);
  // Keep the current tab visible when a destination has more tabs than fit (phones, tablets).
  useEffect(() => {
    const nav = tabsRef.current;
    const active = nav?.querySelector<HTMLElement>('[data-status="active"]');
    if (!nav || !active) return;
    const left = active.offsetLeft - nav.offsetLeft;
    // 40 px leaves room for the scroll arrow that covers each overflowing edge.
    if (
      left < nav.scrollLeft + 40 ||
      left + active.offsetWidth > nav.scrollLeft + nav.clientWidth - 40
    )
      nav.scrollLeft = left - 48;
    updateTabEdges();
  }, [path, o.loading]);
  // Arrows appear only when tabs are hidden on that side (tablets, phones), so every tab stays reachable by pointer.
  const [tabEdges, setTabEdges] = useState({ left: false, right: false });
  function updateTabEdges() {
    const nav = tabsRef.current;
    if (!nav) return;
    const left = nav.scrollLeft > 4;
    const right = nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 4;
    setTabEdges((e) => (e.left === left && e.right === right ? e : { left, right }));
  }
  useEffect(() => {
    const nav = tabsRef.current;
    if (!nav || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => updateTabEdges());
    ro.observe(nav);
    return () => ro.disconnect();
  });
  function scrollTabs(dir: 1 | -1) {
    const nav = tabsRef.current;
    if (!nav) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    nav.scrollBy({ left: dir * nav.clientWidth * 0.6, behavior: reduce ? "instant" : "smooth" });
  }
  const [search, setSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedTerm(searchTerm.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchTerm]);
  useEffect(() => {
    setSearchTerm("");
    setDebouncedTerm("");
  }, [o.org?.id, o.workspace?.id]);
  const records = useQuery({
    queryKey: ["workspace-search", o.org?.id, o.workspace?.id, o.userId, debouncedTerm],
    enabled: search && !!o.org && !!o.workspace && debouncedTerm.length >= 2,
    queryFn: () => {
      if (!o.org || !o.workspace) return [];
      return searchWorkspace(
        supabase,
        { orgId: o.org.id, workspaceId: o.workspace.id, userId: o.userId },
        debouncedTerm,
      );
    },
  });
  function openRecord(hit: WorkspaceSearchHit) {
    setSearch(false);
    setOpen(false);
    if (hit.kind === "projects") navigate({ to: "/app/projects", search: { item: hit.id } });
    else if (hit.kind === "tasks") navigate({ to: "/app/tasks", search: { item: hit.id } });
    else if (hit.kind === "campaigns") navigate({ to: "/app/campaigns", search: { item: hit.id } });
    else
      navigate({
        to:
          hit.kind === "documents"
            ? "/app/documents"
            : hit.kind === "business_facts"
              ? "/app/profile"
              : "/app/growth-officer",
      });
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch((s) => !s);
      }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { redirect: undefined }, replace: true });
  }
  if (o.loading)
    return (
      <div
        role="status"
        className="flex min-h-screen items-center justify-center text-sm text-muted-foreground"
      >
        {t("pages.sh.opening")}
      </div>
    );
  if (o.error)
    return (
      <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p>{t("pages.sh.loadFailed")}</p>
        <Button onClick={() => o.refresh()}>{t("pages.sh.retry")}</Button>
      </div>
    );
  if (!o.memberships.length) return <CreateOrganization />;
  if (
    firstSetup ||
    (o.workspace && (path === "/app" || path === "/app/overview") && setup.isPending)
  )
    return (
      <p role="status" className="p-8 text-sm text-muted-foreground">
        {t("ob.loading")}
      </p>
    );
  return (
    <div className="flex min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only z-50 focus:not-sr-only focus:fixed focus:bg-card focus:p-3"
      >
        {t("shell.skip")}
      </a>
      <aside
        ref={drawerRef}
        inert={!open && !desktop}
        aria-label={t("pages.sh.mainNav")}
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[260px] shrink-0 flex-col bg-sidebar text-sidebar-foreground transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-20 items-center justify-between px-5">
          <Link to="/app" aria-label="Upnova">
            <Brand
              subtitle={t("ux.brand.sub")}
              className="text-sm"
              markClassName="bg-sidebar-primary text-sidebar-primary-foreground"
              subtitleClassName="text-sidebar-muted"
            />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground lg:hidden"
            onClick={() => setOpen(false)}
            aria-label={t("shell.closeMenu")}
          >
            <X />
          </Button>
        </div>
        <div className="mx-3 rounded-xl bg-sidebar-accent px-3 py-3 text-xs text-sidebar-muted">
          <p className="truncate font-medium text-sidebar-foreground">{o.org?.name}</p>
          <p className="mt-1 truncate">{o.workspace?.name ?? t("shell.noWorkspace")}</p>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <div className="space-y-1">
            {primaryNavigation.map((it) => (
              <Button
                key={it.to}
                variant="ghost"
                asChild
                className={cn(
                  "h-auto min-h-14 w-full items-start justify-start gap-3 whitespace-normal rounded-xl px-3 py-2.5 text-left text-sm text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  domain?.domain === it.domain && "bg-sidebar-accent text-sidebar-foreground",
                )}
              >
                <Link
                  to={it.to}
                  onClick={() => setOpen(false)}
                  aria-current={domain?.domain === it.domain ? "location" : undefined}
                >
                  <it.icon
                    className={cn(
                      "mt-0.5 text-sidebar-muted",
                      domain?.domain === it.domain && "text-sidebar-primary",
                    )}
                  />
                  <span className="min-w-0">
                    <span className="block font-medium">{t(`ux.dest.${it.domain}`)}</span>
                    <span className="block text-2xs font-normal text-sidebar-muted">
                      {t(`ux.destQ.${it.domain}`)}
                    </span>
                  </span>
                </Link>
              </Button>
            ))}
          </div>
          {contextualGroups.length > 1 && (
            <div className="mt-5 border-t border-sidebar-border pt-4">
              <p className="mb-2 px-3 text-xs text-sidebar-muted">{t("lead.domain.context")}</p>
              {contextualGroups.map((g) => (
                <Button
                  key={g.group}
                  variant="ghost"
                  asChild
                  className={cn(
                    "h-auto min-h-11 w-full justify-start whitespace-normal text-left text-xs text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                    group?.group === g.group && "bg-sidebar-accent font-semibold",
                  )}
                >
                  <Link to={g.items[0].to} onClick={() => setOpen(false)}>
                    {groupLabel(g.group)}
                  </Link>
                </Button>
              ))}
            </div>
          )}
          <div className="mt-5 border-t border-sidebar-border pt-3">
            <Button
              variant="ghost"
              asChild
              className="h-auto min-h-11 w-full justify-start whitespace-normal text-left text-xs text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-foreground"
            >
              <Link to="/app/settings" onClick={() => setOpen(false)}>
                <Building2 />
                {t("lead.domain.settings")}
              </Link>
            </Button>
            <Button
              variant="ghost"
              asChild
              className="h-auto min-h-11 w-full justify-start whitespace-normal text-left text-xs text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground"
            >
              <Link to="/app/campaigns" onClick={() => setOpen(false)}>
                <Wrench />
                {t("ux.expert")}
              </Link>
            </Button>
          </div>
          <Button
            variant="ghost"
            onClick={() => {
              setOpen(false);
              setSearch(true);
            }}
            className="mt-6 w-full justify-start gap-3 px-3 text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground"
          >
            <Search />
            {t("shell.searchActions")}
          </Button>
          {o.isPlatformStaff && (
            <Button
              variant="ghost"
              className="mt-3 w-full justify-start text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              asChild
            >
              <Link to="/admin">
                <Shield />
                {t("shell.ownerCenter")}
              </Link>
            </Button>
          )}
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <div className="flex items-center gap-2 px-2 py-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
              {o.email.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium">{o.email}</p>
              <p className="mt-0.5 text-2xs capitalize text-sidebar-muted">
                {o.role ? roleLabel(o.role) : ""} ·{" "}
                {o.workspaceRole ? roleLabel(o.workspaceRole) : t("pages.sh.noWsAccess")}
              </p>
            </div>
          </div>
          <div className="px-2 pb-2">
            <select
              aria-label={t("shell.language")}
              title={t("shell.language")}
              value={locale}
              onChange={(e) => {
                if (isLocale(e.target.value)) setLocale(e.target.value);
              }}
              className="h-8 w-full min-w-0 rounded-md border border-sidebar-border bg-sidebar-accent px-1.5 text-xs text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {LOCALES.map((l) => (
                <option key={l} value={l}>
                  {LOCALE_NAME[l]}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              className="text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground"
            >
              <LogOut />
              {t("shell.signOut")}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground"
              aria-label={t("shell.theme")}
              title={t("shell.theme")}
              onClick={() => {
                const dark = document.documentElement.classList.toggle("dark");
                localStorage.setItem("ago.theme", dark ? "dark" : "light");
              }}
            >
              <Sun className="hidden dark:block" />
              <Moon className="dark:hidden" />
            </Button>
          </div>
        </div>
      </aside>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-foreground/30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <CommandDialog open={search} onOpenChange={setSearch}>
        <CommandInput
          value={searchTerm}
          onValueChange={setSearchTerm}
          maxLength={100}
          placeholder={t("shell.searchPlaceholder")}
        />
        <CommandList>
          <CommandEmpty>
            {records.isFetching ? t("pages.sh.searching") : t("pages.sh.noMatches")}
          </CommandEmpty>
          {records.isError && (
            <p role="alert" className="px-4 py-3 text-xs text-destructive">
              {t("pages.sh.recordsFailed")}
              <Button variant="link" size="sm" onClick={() => records.refetch()}>
                {t("pages.sh.retry")}
              </Button>
            </p>
          )}
          {!!records.data?.length && (
            <CommandGroup heading={t("pages.sh.records")}>
              {records.data.map((hit) => (
                <CommandItem
                  key={`${hit.kind}:${hit.id}`}
                  value={`${searchTerm} ${hit.kind} ${hit.title}`}
                  onSelect={() => openRecord(hit)}
                >
                  <Search />
                  <span className="min-w-0 break-words">
                    <span className="block">{hit.title}</span>
                    <span className="text-xs text-muted-foreground">{kindLabel(hit.kind)}</span>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          <CommandGroup heading={t("pages.sh.quick")}>
            <CommandItem
              onSelect={() => {
                setSearch(false);
                navigate({ to: "/app/growth-officer" });
              }}
            >
              <Sparkles />
              {t("pages.sh.ask")}
            </CommandItem>
            <CommandItem
              onSelect={() => {
                setSearch(false);
                navigate({ to: "/app/onboarding" });
              }}
            >
              <Building2 />
              {t("pages.sh.reviewProfile")}
            </CommandItem>
          </CommandGroup>
          {NAVIGATION.map((g) => (
            <CommandGroup key={g.group} heading={groupLabel(g.group)}>
              {g.items.map((it) => (
                <CommandItem
                  key={it.to}
                  value={`${g.group} ${it.label} ${navLabel(it.to)}`}
                  onSelect={() => {
                    setSearch(false);
                    setOpen(false);
                    navigate({ to: it.to });
                  }}
                >
                  <it.icon />
                  {navLabel(it.to)}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
      <main id="main-content" tabIndex={-1} inert={open && !desktop} className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-1 border-b border-border/70 bg-background/90 px-3 backdrop-blur sm:gap-3 md:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label={t("shell.openMenu")}
          >
            <Menu />
          </Button>
          <div className="min-w-0 overflow-hidden">
            <WorkspaceContext />
          </div>
          {staging && (
            <span
              role="note"
              className="shrink-0 rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-2xs font-semibold text-warning"
              title={t("shell.staging")}
            >
              <span className="sm:hidden">Staging</span>
              <span className="hidden sm:inline">{t("shell.staging")}</span>
            </span>
          )}
          <span className="hidden text-xs text-muted-foreground xl:block">
            / {current ? navLabel(current.to) : t("shell.discovery")}
          </span>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="px-2 text-muted-foreground"
              onClick={() => setSearch(true)}
              aria-label={t("shell.search")}
              title={t("shell.searchActions")}
            >
              <Search />
              <span className="hidden text-xs lg:inline">{t("shell.searchShort")}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="hidden px-2 text-muted-foreground lg:inline-flex"
              onClick={() => setNova(true)}
              aria-haspopup="dialog"
            >
              <Sparkles />
              <span className="text-xs">{t("ux.nova.title")}</span>
            </Button>
            <div key={`${o.userId}/${o.org?.id}/${o.workspace?.id}`}>
              <WorkspaceTools />
            </div>
          </div>
        </header>
        {group && group.items.length > 1 && (
          <div className="relative pt-4">
            <nav
              ref={tabsRef}
              aria-label={groupLabel(group.group)}
              onScroll={updateTabEdges}
              className="mx-auto flex max-w-[1320px] gap-1.5 overflow-x-auto px-4 [mask-image:linear-gradient(to_right,transparent,black_16px,black_calc(100%-24px),transparent)] [scrollbar-width:none] md:px-6 lg:px-10"
            >
              {group.items.map((it) => (
                <Link
                  key={it.to}
                  to={it.to}
                  activeOptions={{ exact: "exact" in it && it.exact }}
                  className="flex min-h-10 shrink-0 items-center rounded-full border border-border bg-card px-4 text-sm text-muted-foreground hover:text-foreground data-[status=active]:border-primary data-[status=active]:bg-primary data-[status=active]:text-primary-foreground"
                >
                  <span>{navLabel(it.to)}</span>
                </Link>
              ))}
            </nav>
            {(["left", "right"] as const).map((side) =>
              tabEdges[side] ? (
                <Button
                  key={side}
                  type="button"
                  variant="ghost"
                  aria-label={side === "left" ? t("lead.previousPages") : t("lead.nextPages")}
                  onClick={() => scrollTabs(side === "left" ? -1 : 1)}
                  className={cn(
                    "absolute inset-y-0 hidden w-9 items-center justify-center bg-background text-muted-foreground hover:text-foreground sm:flex",
                    side === "left"
                      ? "left-0 border-r border-border"
                      : "right-0 border-l border-border",
                  )}
                >
                  {side === "left" ? (
                    <ChevronLeft className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </Button>
              ) : null,
            )}
          </div>
        )}
        <div
          key={`${o.org?.id}/${o.workspace?.id}`}
          className="app-content mx-auto max-w-[1320px] px-4 py-7 md:px-8 md:py-9 lg:px-10"
        >
          {!o.workspace && (
            <div role="status" className="mb-6 border-l-2 border-warning pl-4 text-sm">
              {t("pages.sh.noAssignment")}
            </div>
          )}
          <Outlet />
        </div>
        <div className="h-20 lg:hidden" aria-hidden />
        <nav
          aria-label={t("pages.sh.mainNav")}
          className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        >
          {primaryNavigation.map((it) => (
            <Link
              key={it.to}
              to={it.to}
              aria-current={domain?.domain === it.domain ? "location" : undefined}
              className={cn(
                "flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 px-1 text-2xs text-muted-foreground",
                domain?.domain === it.domain && "font-semibold text-primary",
              )}
            >
              <it.icon className="h-5 w-5 shrink-0" />
              <span className="line-clamp-2 max-w-full text-center leading-tight">
                {t(`ux.dest.${it.domain}`)}
              </span>
            </Link>
          ))}
          <button
            type="button"
            onClick={() => setNova(true)}
            aria-haspopup="dialog"
            className="flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 px-1 text-2xs text-muted-foreground"
          >
            <Sparkles className="h-5 w-5 shrink-0" />
            <span className="line-clamp-2 max-w-full text-center leading-tight">
              {t("ux.tab.ask")}
            </span>
          </button>
        </nav>
        <NovaPanel
          key={`${o.org?.id}/${o.workspace?.id}`}
          open={nova}
          onOpenChange={setNova}
          domain={domain?.domain}
          pageLabel={current ? navLabel(current.to) : undefined}
        />
      </main>
    </div>
  );
}

function CreateOrganization() {
  const o = useOrg();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [ws, setWs] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { data, error } = await supabase.rpc("create_organization", {
      _name: name,
      _workspace_name: ws || name,
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    o.setOrgId(data as string);
    await o.refresh();
    navigate({ to: "/app/onboarding" });
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={submit} className="w-full max-w-md py-8">
        <div className="text-xs font-medium uppercase tracking-wider text-primary">
          {t("pages.co.kicker")}
        </div>
        <h1 className="mt-2 text-2xl font-bold">{t("pages.co.title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("pages.co.sub")}</p>
        <div className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="org">{t("pages.co.org")}</Label>
            <Input
              id="org"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Acme Inc."
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ws">
              {t("pages.co.ws")}{" "}
              <span className="text-muted-foreground">{t("pages.co.optional")}</span>
            </Label>
            <Input
              id="ws"
              maxLength={120}
              value={ws}
              onChange={(e) => setWs(e.target.value)}
              placeholder={t("pages.co.wsPh")}
            />
          </div>
          <Button className="w-full" disabled={busy}>
            {busy ? t("pages.co.creating") : t("pages.co.continue")}
          </Button>
        </div>
      </form>
    </div>
  );
}
