import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type ExplainerMedia = {
  video: string;
  poster: string;
};

/** The silent explainer film; a locale change remounts it so the matching language version loads. */
export function ExplainerPlayer({
  media,
  className,
}: {
  media: ExplainerMedia;
  className?: string;
}) {
  const { t } = useI18n();
  const [failed, setFailed] = useState(false);
  return (
    <figure
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card text-left shadow-floating",
        className,
      )}
    >
      <video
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
      <figcaption className="px-5 py-4 text-sm leading-relaxed text-muted-foreground">
        {t("web.video.note")}
      </figcaption>
      {failed && (
        <p role="alert" className="px-5 pb-4 text-sm">
          {t("web.video.error")}
        </p>
      )}
    </figure>
  );
}
