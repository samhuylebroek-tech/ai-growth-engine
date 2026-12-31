import { createFileRoute } from "@tanstack/react-router";
import { readLocale } from "@/lib/i18n";
import { translate } from "@/lib/i18n/messages";
import { pageHead } from "@/lib/page-head";
import { PublicExperience } from "@/components/public/experience";

export const Route = createFileRoute("/")({
  head: () => {
    const l = readLocale();
    return pageHead(translate(l, "web.home.head.t"), translate(l, "web.home.head.d"), "/");
  },
  component: PublicExperience,
});
