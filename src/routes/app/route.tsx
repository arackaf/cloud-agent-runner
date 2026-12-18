import { getLoginStateQueryOptions } from "#/server-functions/login-state";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/app")({
  loader: async ({ context }) => {
    const { queryClient } = context;
    const { loggedIn } = await queryClient.query(getLoginStateQueryOptions());

    if (!loggedIn) {
      throw redirect({
        to: "/",
      });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/app"!</div>;
}
