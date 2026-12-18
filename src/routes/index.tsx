import { GoogleIcon } from "#/components/icons/Google";
import { Button } from "#/components/ui/button";
import { createAuthClient } from "#/lib/auth-client";
import { getLoginStateQueryOptions } from "#/server-functions/login-state-query-options";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const { queryClient } = context;
    const { loggedIn } = await queryClient.query(getLoginStateQueryOptions());

    if (loggedIn) {
      throw redirect({ to: "/app" });
    }

    return {
      loggedIn,
    };
  },
  component: Home,
});

function Home() {
  const { loggedIn } = Route.useLoaderData();

  return (
    <div className="p-8">
      <div>Public Page</div>
      <div className="flex flex-wrap items-center gap-3 pt-2">
        {!loggedIn ? (
          <Button
            type="button"
            variant="default"
            onClick={() => {
              const authClient = createAuthClient();
              authClient.signIn.social({ provider: "google" });
            }}
          >
            <GoogleIcon className="w-4! h-4!" fill="white" /> Login with Google
          </Button>
        ) : null}
      </div>
    </div>
  );
}
