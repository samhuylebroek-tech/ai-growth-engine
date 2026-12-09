import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

/** One product signature across the public site, access screens and signed-in workspace. */
export function Brand({
  subtitle,
  className,
  markClassName,
  nameClassName,
  subtitleClassName,
}: {
  subtitle?: string;
  className?: string;
  markClassName?: string;
  nameClassName?: string;
  subtitleClassName?: string;
}) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm",
          markClassName,
        )}
      >
        <svg viewBox="0 0 32 32" className="size-6" fill="none" aria-hidden="true">
          <path
            d="M6 8v8c0 5 3 8 7 8s7-3 7-8V8"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17 13 26 4m0 0h-6m6 0v6"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={cn("min-w-0 font-display text-base font-semibold leading-tight", nameClassName)}
      >
        {BRAND.name}
        {subtitle && (
          <span
            className={cn(
              "mt-0.5 block font-sans text-2xs font-normal text-muted-foreground",
              subtitleClassName,
            )}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
