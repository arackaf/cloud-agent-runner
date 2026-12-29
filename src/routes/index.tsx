import { NavBar, NavBarButton } from "#/components/NavBar";
import { createAuthClient } from "#/lib/auth-client";
import { getLoginStateQueryOptions } from "#/server-functions/login-state-query-options";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const { queryClient } = context;
    const { loggedIn } = await queryClient.query(getLoginStateQueryOptions());

    if (loggedIn) {
      // throw redirect({ to: "/app" });
    }
  },
  component: Home,
});

function login() {
  const authClient = createAuthClient();
  authClient.signIn.social({ provider: "google" });
}

function Home() {
  return (
    <>
      <NavBar>
        <NavBarButton className="cursor-pointer" onClick={login}>
          Login
        </NavBarButton>
      </NavBar>
      <main className="flex flex-col items-center gap-4 px-4 py-32 text-center">
        <h1 className="text-5xl font-bold tracking-tight">Cloud Runner</h1>
        <p className="text-sm text-muted-foreground sm:text-lg">
          Lorem ipsum dolor sit amet, consectetur
          <br />
          adipiscing elit, sed do eiusmod tempor
          <br />
          incididunt ut labore et dolore magna aliqua.
        </p>
      </main>
    </>
  );
}
