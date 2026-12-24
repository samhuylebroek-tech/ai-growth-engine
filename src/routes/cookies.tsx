import { createFileRoute } from "@tanstack/react-router";
import { LegalDocument } from "@/components/public/legal-document";
import { localHead } from "@/lib/page-head";

export const Route = createFileRoute("/cookies")({
  head: () => localHead("cookies", "/cookies"),
  component: () => <LegalDocument kind="cookies" />,
});
