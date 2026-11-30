import { createFileRoute } from "@tanstack/react-router";
import { localHead } from "@/lib/page-head";
import { Pipeline } from "@/components/crm/pipeline";
import { pipelineEntry } from "@/lib/pipeline-entry";
export const Route = createFileRoute("/_authenticated/app/pipeline")({
  validateSearch: pipelineEntry,
  head: () => localHead("pipeline"),
  component: PipelinePage,
});
function PipelinePage() {
  const { contact, sale } = Route.useSearch();
  return (
    <Pipeline
      key={`${contact ?? "all"}/${sale ? "sale" : "contact"}`}
      initialContact={contact}
      initialSale={sale}
    />
  );
}
