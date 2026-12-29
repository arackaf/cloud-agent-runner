import { getLoginStateQueryOptions } from "#/server-functions/login-state";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/app/")({
  component: RouteComponent,
  loader: async ({ context }) => {
    const { queryClient } = context;
    const { loggedIn } = await queryClient.query(getLoginStateQueryOptions());

    if (loggedIn) {
      throw redirect({
        to: "/app/dashboard",
      });
    }
  },
});

function RouteComponent() {
  return <div>Logged In</div>;
}
