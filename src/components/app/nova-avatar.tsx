import { cn } from "@/lib/utils";
import { NOVA_NAME } from "@/lib/nova";

const SIZES = {
  sm: "h-7 w-7",
  md: "h-11 w-11",
  lg: "h-16 w-16 sm:h-20 sm:w-20",
} as const;

/** A local, recognizable face for Nova; no remote image or tracking request is needed. */
export function NovaAvatar({
  size = "md",
  decorative = false,
  className,
}: {
  size?: keyof typeof SIZES;
  decorative?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn("relative inline-flex shrink-0", SIZES[size], className)}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : NOVA_NAME}
      aria-hidden={decorative || undefined}
    >
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full overflow-hidden rounded-full bg-nova shadow-control motion-safe:animate-[content-in_400ms_ease-out]"
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="31" className="fill-nova" />
        <path d="M10 64c1-15 10-23 22-23s21 8 22 23" className="fill-primary" />
        <path d="M20 40c2 5 6 8 12 8s10-3 12-8v-8H20z" className="fill-primary-foreground" />
        <ellipse cx="32" cy="27" rx="15" ry="17" className="fill-primary-foreground" />
        <path
          d="M16 30C12 12 23 5 34 6c13 1 19 10 15 27-3-3-5-8-5-13-6 5-15 6-24 3-1 3-2 5-4 7z"
          className="fill-primary"
        />
        <path d="M18 23c-3 7-2 14 2 18-1-7 0-12 2-16z" className="fill-primary" />
        <path d="M46 22c3 7 2 14-2 19 1-7 0-12-2-16z" className="fill-primary" />
        <path
          d="M23 27c2-1 4-1 6 0M35 27c2-1 4-1 6 0"
          className="stroke-foreground/60"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="26" cy="30" r="1.5" className="fill-foreground" />
        <circle cx="38" cy="30" r="1.5" className="fill-foreground" />
        <path
          d="M32 31v4"
          className="stroke-foreground/40"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M26 37c3 4 9 4 12 0"
          className="stroke-foreground"
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="21" cy="34" r="2.2" className="fill-primary-glow/25" />
        <circle cx="43" cy="34" r="2.2" className="fill-primary-glow/25" />
      </svg>
      <span
        className="absolute bottom-0 right-0 h-1/4 w-1/4 rounded-full border-2 border-card bg-success motion-safe:animate-pulse"
        aria-hidden="true"
      />
    </span>
  );
}
