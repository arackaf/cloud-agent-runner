import type { FC } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { SandboxList } from "#/components/sandboxes/SandboxList";
import { buttonVariants } from "#/components/ui/button";
import { getSandboxesQueryOptions } from "#/server-functions/sandboxes";

const RouteComponent: FC = () => {
  const { data: sandboxes } = useSuspenseQuery(getSandboxesQueryOptions());

  return (
    <div className="flex max-w-md flex-col gap-8">
      <h1 className="text-2xl font-semibold">Sandboxes</h1>
      <Link to="/app/new-sandbox" className={buttonVariants({ className: "no-shift self-start" })}>
        New Sandbox
      </Link>
      <SandboxList sandboxes={sandboxes} />
    </div>
  );
};

// Must stay below RouteComponent, which is a const and so isn't hoisted
export const Route = createFileRoute("/app/sandboxes")({
  loader: ({ context }) => {
    const { queryClient } = context;

    // Prefetch without blocking navigation; useSuspenseQuery surfaces any error
    queryClient.query(getSandboxesQueryOptions()).catch(() => {});
  },
  component: RouteComponent,
});
