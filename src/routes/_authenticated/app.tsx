import { notifyOrganizationCreated } from "@/lib/comm.functions";
import { useServerFn } from "@tanstack/react-start";
import { PlanNotice } from "@/components/app/plan-notice";
import {
  createFileRoute,
  Link,
  Navigate,
  Outlet,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { userErrorText } from "@/lib/server-error";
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
import { HelpHint, saveHelp } from "@/components/app/help";
import { Checkbox } from "@/components/ui/checkbox";
import { useI18n } from "@/lib/i18n";
import { LOCALES, LOCALE_NAME, MESSAGES, isLocale, type MessageKey } from "@/lib/i18n/messages";
import { browserEnvironment } from "@/lib/environment";
import { can } from "@/lib/permissions";
import { Brand } from "@/components/app/brand";
import { NovaPanel } from "@/components/app/nova-panel";
import { AppSidebar } from "@/components/app/app-sidebar";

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
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    setCollapsed(localStorage.getItem("upnova.sidebar") === "collapsed");
  }, []);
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
  // The main administrator has no customer organization: straight to the control center.
  if (!o.memberships.length && o.isPlatformStaff) return <Navigate to="/admin" replace />;
  if (!o.memberships.length) return <CreateOrganization />;
  return (
    <div className="flex min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only z-50 focus:not-sr-only focus:fixed focus:bg-card focus:p-3"
      >
        {t("shell.skip")}
      </a>
      <AppSidebar
        drawerRef={drawerRef}
        open={open}
        desktop={desktop}
        collapsed={collapsed}
        activeDomain={domain?.domain}
        activeGroup={group?.group}
        isAt={isAt}
        org={o}
        roleText={
          o.role && o.role === o.workspaceRole
            ? roleLabel(o.role)
            : `${o.role ? roleLabel(o.role) : ""} · ${o.workspaceRole ? roleLabel(o.workspaceRole) : t("pages.sh.noWsAccess")}`
        }
        onClose={() => setOpen(false)}
        onToggleCollapsed={() =>
          setCollapsed((c) => {
            localStorage.setItem("upnova.sidebar", c ? "open" : "collapsed");
            return !c;
          })
        }
        onSearch={() => setSearch(true)}
        onNova={() => setNova(true)}
        onSignOut={signOut}
      />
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
                    <span className="block">
                      {/* Conversation titles are stored with an internal specialist key in front. */}
                      {hit.kind === "conversations"
                        ? hit.title.replace(/^[a-z_]+:\s*/, "")
                        : hit.title}
                    </span>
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
        <header className="sticky top-0 z-20 flex h-14 items-center gap-1 border-b border-border/70 bg-background/90 px-3 backdrop-blur sm:gap-3 md:px-8">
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
            <div key={`${o.userId}/${o.org?.id}/${o.workspace?.id}`}>
              <WorkspaceTools />
            </div>
          </div>
        </header>
        <div
          key={`${o.org?.id}/${o.workspace?.id}`}
          className="app-content mx-auto max-w-[1320px] px-4 py-7 md:px-8 md:py-9 lg:px-10"
        >
          {!o.workspace && (
            <div role="status" className="mb-6 border-l-2 border-warning pl-4 text-sm">
              {t("pages.sh.noAssignment")}
            </div>
          )}
          <PlanNotice />
          <Outlet />
        </div>
        <NovaPanel
          key={`nova:${o.org?.id}/${o.workspace?.id}`}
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
  const { t, locale } = useI18n();
  const notifyCreated = useServerFn(notifyOrganizationCreated);
  const [name, setName] = useState("");
  const [ws, setWs] = useState("");
  const [busy, setBusy] = useState(false);
  const [guided, setGuided] = useState(true);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { data, error } = await supabase.rpc("create_organization", {
      _name: name,
      _workspace_name: ws || name,
    });
    setBusy(false);
    if (error) {
      toast.error(userErrorText(error.message));
      return;
    }
    // Welcome e-mail and the notice to Upnova; never blocks the customer when it fails.
    void notifyCreated({ data: { orgId: data as string, locale } }).catch(() => undefined);
    saveHelp(o.userId, (s) => ({ ...s, mode: guided ? "guided" : "self", cardHidden: false }));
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
        <ol
          aria-label={t("help.co.steps")}
          className="mt-4 grid grid-cols-3 gap-2 text-xs text-muted-foreground"
        >
          {([1, 2, 3] as const).map((n) => (
            <li
              key={n}
              {...(n === 1 ? { "aria-current": "step" as const } : {})}
              className={cn(
                "border-t-2 border-border pt-2",
                n === 1 && "border-primary text-foreground",
              )}
            >
              <span className="font-semibold">{n}.</span> {t(`help.co.s${n}`)}
            </li>
          ))}
        </ol>
        <h1 className="mt-6 text-2xl font-bold">{t("pages.co.title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("pages.co.sub")}</p>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center">
            {t("help.co.trial")}
            <HelpHint term="trial" />
          </span>
          <span className="inline-flex items-center">
            {t("help.co.private")}
            <HelpHint term="privacy" />
          </span>
        </p>
        <div className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="org">{t("pages.co.org")}</Label>
            <Input
              id="org"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("pages.co.orgPh")}
              className="h-12 text-base"
            />
          </div>
          <details className="text-sm">
            <summary className="cursor-pointer text-muted-foreground">{t("pages.co.more")}</summary>
            <div className="mt-3 space-y-1.5">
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
          </details>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-border p-3 text-sm">
            <Checkbox
              className="mt-0.5"
              checked={guided}
              onCheckedChange={(v) => setGuided(v === true)}
            />
            <span>
              <span className="font-medium">{t("help.co.guide")}</span>
              <span className="block text-xs text-muted-foreground">{t("help.co.guideHint")}</span>
            </span>
          </label>
          <Button className="min-h-12 w-full text-base" disabled={busy}>
            {busy ? t("pages.co.creating") : t("pages.co.continue")}
          </Button>
        </div>
      </form>
    </div>
  );
}
