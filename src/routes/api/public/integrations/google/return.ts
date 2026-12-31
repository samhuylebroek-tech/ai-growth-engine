import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/integrations/google/return")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { configuredGoogleReturnResponse } =
          await import("@/lib/integrations/google-return.server");
        return configuredGoogleReturnResponse(request);
      },
    },
  },
});
