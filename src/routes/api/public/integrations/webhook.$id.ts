import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { readBoundedText } from "@/lib/request-limits";
import {
  checkDelivery,
  MAX_BODY_BYTES,
  outcomeStatus,
  SIGNATURE_HEADER,
  TIMESTAMP_HEADER,
} from "@/lib/integrations/webhook";

// Public inbound webhook for Zapier, Make, n8n or an own tool. No service role: the signature, clock window,
// duplicates, limits and revocation are all checked by receive_integration_webhook (proposal 0097).
export const Route = createFileRoute("/api/public/integrations/webhook/$id")({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        const id = z.guid().safeParse(params.id);
        if (!id.success) return Response.json({ status: "unknown" }, { status: 404 });
        // Stop reading at the limit: a body without a declared length must not fill memory before the size check.
        const body = await readBoundedText(request, MAX_BODY_BYTES);
        if (body === null) return Response.json({ status: "too_large" }, { status: 413 });
        const check = checkDelivery(
          request.headers.get(TIMESTAMP_HEADER),
          request.headers.get(SIGNATURE_HEADER),
          new TextEncoder().encode(body).length,
        );
        if (!check.ok) return Response.json({ status: check.error }, { status: check.status });
        const { receiveWebhook } = await import("@/lib/integrations/webhook.server");
        const status = await receiveWebhook(id.data, check.timestamp, check.signature, body);
        if (!status) return Response.json({ status: "unavailable" }, { status: 503 });
        return Response.json({ status }, { status: outcomeStatus(status) });
      },
    },
  },
});
