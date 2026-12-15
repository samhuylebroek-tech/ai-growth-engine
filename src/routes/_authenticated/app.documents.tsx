import { localHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { DocumentsWorkspace } from "@/components/documents/workspace";
export const Route = createFileRoute("/_authenticated/app/documents")({
  head: () => localHead("documents"),
  component: DocumentsWorkspace,
});
