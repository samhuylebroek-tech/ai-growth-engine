import { createFileRoute } from "@tanstack/react-router";
import { LegalDocument } from "@/components/public/legal-document";
import { localHead } from "@/lib/page-head";

export const Route = createFileRoute("/terms")({
  head: () => localHead("terms", "/terms"),
  component: () => <LegalDocument kind="terms" />,
});
