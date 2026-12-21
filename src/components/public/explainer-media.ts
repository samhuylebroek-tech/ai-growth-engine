import nl from "@/assets/upnova-explainer-nl.mp4.asset.json";
import fr from "@/assets/upnova-explainer-fr.mp4.asset.json";
import en from "@/assets/upnova-explainer-en.mp4.asset.json";
import posterNl from "@/assets/upnova-explainer-poster-nl.jpg.asset.json";
import posterFr from "@/assets/upnova-explainer-poster-fr.jpg.asset.json";
import posterEn from "@/assets/upnova-explainer-poster-en.jpg.asset.json";
import type { ExplainerMedia } from "./explainer-player";

const MEDIA = {
  nl: { video: nl.url, poster: posterNl.url },
  fr: { video: fr.url, poster: posterFr.url },
  en: { video: en.url, poster: posterEn.url },
} satisfies Record<string, ExplainerMedia>;

/** The silent explainer film in the visitor's language; English when a language has no version. */
export function explainerMedia(locale: string): ExplainerMedia {
  return MEDIA[locale as keyof typeof MEDIA] ?? MEDIA.en;
}
