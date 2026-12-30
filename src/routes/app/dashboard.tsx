import { useSetupValues } from "#/lib/use-setup-values";
import { getSetupValuesQueryOptions } from "#/server-functions/setup-values";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/app/dashboard")({
  loader: ({ context }) => {
    const { queryClient } = context;

    // Prefetch without blocking navigation; useSuspenseQuery surfaces any error
    queryClient.query(getSetupValuesQueryOptions()).catch(() => {});
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { data } = useSuspenseQuery(getSetupValuesQueryOptions());
  const { setupComplete } = useSetupValues(data);

  return (
    <div className="flex max-w-md flex-col gap-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {!setupComplete && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">One or more setup values are missing.</p>
          <Link to="/app/setup" className="text-blue-500 underline">
            Finish setting up your account
          </Link>
        </div>
      )}
    </div>
  );
}
