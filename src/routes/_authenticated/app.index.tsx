import { createFileRoute, redirect } from "@tanstack/react-router";
// The signed-in home is Today; campaigns live at /app/campaigns. /app stays valid as a redirect.
export const Route = createFileRoute("/_authenticated/app/")({
  beforeLoad: () => {
    throw redirect({ to: "/app/overview", replace: true });
  },
});
