import { useState } from "react";
import { Megaphone, PenLine, Mail, Search, BarChart3, ArrowRight, Target } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const CHANNELS = [
  { key: "ads", Icon: Megaphone },
  { key: "content", Icon: PenLine },
  { key: "email", Icon: Mail },
  { key: "seo", Icon: Search },
  { key: "followup", Icon: BarChart3 },
] as const;

/** An explicit illustration, not a connected provider or executable campaign. */
export function MarketingHub() {
  const { t } = useI18n();
  const [selected, setSelected] = useState<(typeof CHANNELS)[number]["key"]>("ads");
  const Icon = CHANNELS.find((channel) => channel.key === selected)?.Icon ?? Megaphone;
  return (
    <section className="page-container section-space" aria-labelledby="marketing-hub-title">
      <h2 id="marketing-hub-title" className="max-w-3xl text-3xl sm:text-5xl">
        {t("web.home.hub.title")}
      </h2>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{t("web.home.hub.intro")}</p>
      <div className="mt-10 overflow-hidden rounded-3xl border border-border bg-card shadow-panel">
        <div className="flex items-center gap-3 border-b border-border bg-surface p-5 sm:p-7">
          <Target className="size-6 shrink-0 text-primary-glow" aria-hidden />
          <p className="font-semibold">{t("web.home.hub.goal")}</p>
        </div>
        <div className="grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div
            className="grid gap-2 border-b border-border p-4 md:border-b-0 md:border-r"
            role="tablist"
            aria-orientation="vertical"
            aria-label={t("web.home.hub.title")}
          >
            {CHANNELS.map(({ key, Icon: ChannelIcon }) => (
              <button
                key={key}
                id={`channel-${key}`}
                type="button"
                role="tab"
                aria-selected={selected === key}
                tabIndex={selected === key ? 0 : -1}
                aria-controls="channel-panel"
                onClick={() => setSelected(key)}
                onKeyDown={(event) => {
                  const index = CHANNELS.findIndex((channel) => channel.key === key);
                  const next =
                    event.key === "ArrowDown"
                      ? (index + 1) % CHANNELS.length
                      : event.key === "ArrowUp"
                        ? (index + CHANNELS.length - 1) % CHANNELS.length
                        : event.key === "Home"
                          ? 0
                          : event.key === "End"
                            ? CHANNELS.length - 1
                            : null;
                  const channel = next === null ? undefined : CHANNELS[next];
                  if (!channel) return;
                  event.preventDefault();
                  setSelected(channel.key);
                  event.currentTarget.parentElement
                    ?.querySelector<HTMLButtonElement>(`#channel-${channel.key}`)
                    ?.focus();
                }}
                className={`flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 text-left font-medium focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${selected === key ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent"}`}
              >
                <ChannelIcon className="size-5 shrink-0" aria-hidden />
                <span className="min-w-0 flex-1">{t(`web.home.hub.${key}.t`)}</span>
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </button>
            ))}
          </div>
          <div
            id="channel-panel"
            role="tabpanel"
            aria-labelledby={`channel-${selected}`}
            className="flex min-h-64 flex-col justify-center p-7 sm:p-10"
          >
            <Icon className="mb-6 size-9 text-primary-glow" aria-hidden />
            <p className="text-xs font-medium text-muted-foreground">{t("web.home.hub.status")}</p>
            <h3 className="mt-3 text-2xl">{t(`web.home.hub.${selected}.t`)}</h3>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              {t(`web.home.hub.${selected}.d`)}
            </p>
            <p className="mt-8 border-t border-border pt-5 text-sm font-medium">
              {t("web.home.hub.shared")}
            </p>
          </div>
        </div>
      </div>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        {t("web.home.hub.note")}
      </p>
    </section>
  );
}
