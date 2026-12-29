import { useSetupValues } from "#/lib/use-setup-values";
import { getSetupValuesQueryOptions } from "#/server-functions/setup-values";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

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
    <>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p>{setupComplete ? "Setup complete" : "Setup incomplete"}</p>
    </>
  );
}
