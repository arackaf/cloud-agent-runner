import { NavBar, NavBarButton, NavBarLink } from "#/components/NavBar";
import { getLoginStateQueryOptions } from "#/server-functions/login-state";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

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
  return (
    <>
      <NavBar>
        <NavBarLink to="/app/dashboard">Dashboard</NavBarLink>
        <NavBarLink to="/app/setup">Account Setup</NavBarLink>
        <NavBarButton alignRight onClick={() => {}}>
          Logout
        </NavBarButton>
      </NavBar>
      <main className="p-8">
        <Outlet />
      </main>
    </>
  );
}
