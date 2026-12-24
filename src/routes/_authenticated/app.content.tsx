import { createFileRoute } from "@tanstack/react-router";
import { localHead } from "@/lib/page-head";
import { ContentStudio } from "@/components/content/studio";
import { z } from "zod";
export const Route = createFileRoute("/_authenticated/app/content")({
  validateSearch: (search: Record<string, unknown>) => {
    const campaign = z.guid().safeParse(search["campaign"]);
    const asset = z.guid().safeParse(search["asset"]);
    return {
      ...(campaign.success ? { campaign: campaign.data } : {}),
      ...(asset.success ? { asset: asset.data } : {}),
      ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
      ...(typeof search["channel"] === "string" ? { channel: search["channel"] } : {}),
      ...(typeof search["status"] === "string" ? { status: search["status"] } : {}),
    };
  },
  head: () => localHead("content"),
  component: ContentPage,
});
function ContentPage() {
  const { asset, campaign, q, channel, status } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <ContentStudio
      key={`${campaign ?? "all"}/${asset ?? "none"}`}
      initialCampaign={campaign}
      initialAsset={asset}
      filters={{ q: q ?? "", channel: channel ?? "", status: status ?? "" }}
      onFiltersChange={(filters) =>
        void navigate({
          search: () => ({
            ...(campaign ? { campaign } : {}),
            ...(asset ? { asset } : {}),
            ...(filters.q ? { q: filters.q } : {}),
            ...(filters.channel ? { channel: filters.channel } : {}),
            ...(filters.status ? { status: filters.status } : {}),
          }),
          replace: true,
        })
      }
    />
  );
}
