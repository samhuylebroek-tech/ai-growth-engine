import { cn } from "@/lib/utils";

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
            d="M7 22V10l9 7 9-7v12"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M21 6h5v5"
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
        AI Growth Engine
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
