import {
  BarChart3,
  Brain,
  Briefcase,
  Dumbbell,
  ListChecks,
  Map as MapIcon,
  Scissors,
  Search,
  ShoppingBag,
  Users,
  UtensilsCrossed,
  Wrench,
} from "lucide-react";

/** The six parts of the product, in the order a business meets them. */
export const FEATURE_GROUPS = [
  { key: "brain", Icon: Brain, tint: "bg-sun text-sun-foreground" },
  { key: "research", Icon: Search, tint: "bg-sky text-sky-foreground" },
  { key: "plan", Icon: MapIcon, tint: "bg-accent text-accent-foreground" },
  { key: "work", Icon: ListChecks, tint: "bg-mint text-mint-foreground" },
  { key: "results", Icon: BarChart3, tint: "bg-blush text-blush-foreground" },
  { key: "team", Icon: Users, tint: "bg-nova text-nova-foreground" },
] as const;

export const SECTORS = [
  { key: "horeca", Icon: UtensilsCrossed },
  { key: "fitness", Icon: Dumbbell },
  { key: "beauty", Icon: Scissors },
  { key: "services", Icon: Wrench },
  { key: "webshop", Icon: ShoppingBag },
  { key: "b2b", Icon: Briefcase },
] as const;

export const STEPS = [0, 1, 2, 3, 4] as const;
