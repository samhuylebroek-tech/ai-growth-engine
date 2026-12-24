import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type ExplainerMedia = {
  video: string;
  poster: string;
};

/**
 * The silent product film; a locale change remounts it so the matching language version loads.
 * With autoPlay it starts by itself once it is in view, unless the visitor prefers reduced motion;
 * the native controls always let them pause it.
 */
export function ExplainerPlayer({
  media,
  className,
  autoPlay = false,
}: {
  media: ExplainerMedia;
  className?: string;
  autoPlay?: boolean;
}) {
  const { t } = useI18n();
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!autoPlay || !video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        seen.disconnect();
        void video.play().catch(() => undefined);
      },
      { threshold: 0.4 },
    );
    seen.observe(video);
    return () => seen.disconnect();
  }, [autoPlay]);
  return (
    <figure
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card text-left shadow-floating",
        className,
      )}
    >
      <video
        ref={ref}
        aria-label={t("web.video.label")}
        controls
        muted
        playsInline
        preload="none"
        poster={media.poster}
        width={1280}
        height={720}
        className="aspect-video w-full bg-surface"
        onError={() => setFailed(true)}
      >
        <source src={media.video} type="video/mp4" />
      </video>
      {failed && (
        <p role="alert" className="px-5 py-4 text-sm">
          {t("web.video.error")}
        </p>
      )}
    </figure>
  );
}
