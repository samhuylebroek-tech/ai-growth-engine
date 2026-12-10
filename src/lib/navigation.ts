import {
  ClipboardList,
  Coins,
  LineChart,
  LayoutDashboard,
  Sparkles,
  Building2,
  FileText,
  CheckSquare,
  Activity,
  Plug,
  Boxes,
  Settings,
  CreditCard,
  Compass,
  FolderKanban,
  Megaphone,
  Bell,
  PenSquare,
  Target,
  Handshake,
  Search,
  Eye,
  Lightbulb,
  Send,
  BarChart3,
  Banknote,
  FlaskConical,
  TrendingUp,
  Network,
  Bot,
  ListChecks,
  Wallet,
  Map,
} from "lucide-react";
import type { MessageKey } from "@/lib/i18n/messages";

/**
 * Five destinations along the growth journey (reference architecture, phase B): Today, Business,
 * Growth plan, Execution, Results. Nova is a contextual panel, not a destination. Settings and expert
 * tools sit apart so beginners never see them by default. URLs never change when items move between
 * groups, so saved links stay valid. Keep each group to seven items or fewer.
 */
export const NAVIGATION = [
  {
    group: "Today",
    items: [
      { to: "/app/overview", label: "Business overview", icon: LayoutDashboard },
      { to: "/app/notifications", label: "Notifications", icon: Bell },
      { to: "/app/growth-officer", label: "Nova conversations", icon: Sparkles },
    ],
  },
  {
    group: "Business",
    items: [
      { to: "/app/profile", label: "Business knowledge", icon: Building2 },
      { to: "/app/documents", label: "Documents", icon: FileText },
      { to: "/app/competitors", label: "Competitors", icon: Eye },
      { to: "/app/seo", label: "Website check", icon: Search },
    ],
  },
  {
    group: "Plan",
    items: [
      { to: "/app/goals", label: "Goals & budget", icon: Target },
      { to: "/app/opportunities", label: "Growth opportunities", icon: Lightbulb },
    ],
  },
  {
    group: "Execution",
    items: [
      { to: "/app", label: "Campaign overview", icon: Megaphone, exact: true },
      { to: "/app/content", label: "Content Studio", icon: PenSquare },
      { to: "/app/approvals", label: "Review & approvals", icon: CheckSquare },
      { to: "/app/tasks", label: "Tasks", icon: ListChecks },
      { to: "/app/leads", label: "Enquiries & follow-up", icon: Handshake },
      { to: "/app/pipeline", label: "Sales pipeline", icon: Handshake },
    ],
  },
  {
    group: "Results",
    items: [
      { to: "/app/business", label: "Business performance", icon: BarChart3 },
      { to: "/app/performance", label: "Performance", icon: LineChart },
      { to: "/app/revenue", label: "Revenue & attribution", icon: Banknote },
      { to: "/app/costs", label: "Costs & ROI", icon: Wallet },
      { to: "/app/reports", label: "Business reports", icon: ClipboardList },
    ],
  },
  {
    group: "Organization",
    items: [
      { to: "/app/settings", label: "Organization & team", icon: Settings },
      { to: "/app/integrations", label: "Data sources", icon: Plug },
      { to: "/app/billing", label: "Plan & credits", icon: CreditCard },
      { to: "/app/organization", label: "Organization overview", icon: Network },
      { to: "/app/test-guide", label: "Test guide", icon: Map },
    ],
  },
  {
    group: "Expert",
    items: [
      { to: "/app/campaigns", label: "Campaign workspace", icon: Megaphone },
      { to: "/app/projects", label: "Projects", icon: FolderKanban },
      { to: "/app/agents", label: "AI specialists", icon: Bot },
      { to: "/app/intelligence", label: "Growth intelligence", icon: Compass },
      { to: "/app/modules", label: "Growth areas", icon: Boxes },
      { to: "/app/actions", label: "External actions", icon: Send },
    ],
  },
  {
    group: "ExpertResults",
    items: [
      { to: "/app/activity", label: "Activity & results", icon: Activity },
      { to: "/app/experiments", label: "Experiments", icon: FlaskConical },
      { to: "/app/improvements", label: "Improvements", icon: TrendingUp },
      { to: "/app/economics", label: "Growth economics", icon: Coins },
    ],
  },
] as const;

/** Groups outside the five daily destinations; reached from the menu's settings and expert links. */
export const SECONDARY_GROUPS = ["Organization", "Expert", "ExpertResults"] as const;

/** Where pages outside the menu (onboarding, detail pages without a parent) belong. */
export const FALLBACK_GROUP = "Today";

export const primaryNavigation = [
  { domain: "today", to: "/app/overview", icon: LayoutDashboard, groups: ["Today"] },
  { domain: "business", to: "/app/profile", icon: Building2, groups: ["Business"] },
  { domain: "plan", to: "/app/goals", icon: Target, groups: ["Plan"] },
  { domain: "execution", to: "/app", icon: Megaphone, groups: ["Execution"] },
  { domain: "results", to: "/app/business", icon: BarChart3, groups: ["Results"] },
] as const;

export type NavigationDomain = (typeof primaryNavigation)[number]["domain"];

export function navigationDomain(group: string | undefined) {
  return primaryNavigation.find((domain) => domain.groups.some((name) => name === group));
}

export function navigationGroupKey(group: string): MessageKey {
  if (group === "Expert" || group === "ExpertResults") return "ux.expert";
  const domain = navigationDomain(group);
  if (domain) return `ux.dest.${domain.domain}`;
  return `nav.group.${group}` as MessageKey;
}
export function navigationPageKey(path: string): MessageKey {
  return path === "/app/leads" ? "lead.nav" : (`nav.${path}` as MessageKey);
}
