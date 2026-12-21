import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type ExplainerMedia = {
  video: string;
  captions: string;
  poster: string;
};

/** Locale changes remount the media element, stopping the previous narration. */
export function ExplainerPlayer({
  media,
  className,
}: {
  media: ExplainerMedia;
  className?: string;
}) {
  const { locale, t } = useI18n();
  const [failed, setFailed] = useState(false);
  return (
    <figure
      className={cn(
        "overflow-hidden rounded-3xl border border-border bg-card shadow-panel",
        className,
      )}
    >
      <video
        aria-label={t("web.video.label")}
        controls
        playsInline
        preload="none"
        poster={media.poster}
        width={1280}
        height={720}
        className="aspect-video w-full bg-surface"
        onError={() => setFailed(true)}
      >
        <source src={media.video} type="video/mp4" />
        <track
          kind="captions"
          src={media.captions}
          srcLang={locale}
          label={locale.toUpperCase()}
          default
        />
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
