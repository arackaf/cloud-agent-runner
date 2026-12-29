import { NavBar, NavBarButton, NavBarLink } from "#/components/NavBar";
import { createAuthClient } from "#/lib/auth-client";
import { getLoginStateQueryOptions } from "#/server-functions/login-state";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";
import { Suspense } from "react";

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
  const logout = async () => {
    const authClient = createAuthClient();
    await authClient.signOut();
    window.location.reload();
  };

  return (
    <>
      <NavBar>
        <NavBarLink to="/app/dashboard">Dashboard</NavBarLink>
        <NavBarLink to="/app/setup">Account Setup</NavBarLink>
        <NavBarButton className="cursor-pointer" alignRight onClick={logout}>
          Logout
        </NavBarButton>
      </NavBar>
      <main className="p-8">
        <Suspense fallback={<LoaderCircle className="mx-auto size-8 animate-spin" aria-label="Loading" />}>
          <Outlet />
        </Suspense>
      </main>
    </>
  );
}
