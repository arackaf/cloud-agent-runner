import type { FC } from "react";
import { createFileRoute } from "@tanstack/react-router";

const RouteComponent: FC = () => {
  const { threadId } = Route.useParams();

  return (
    <div className="flex max-w-md flex-col gap-8">
      <h1 className="text-2xl font-semibold">Sandbox</h1>
      <p className="text-sm text-muted-foreground">Thread {threadId}</p>
    </div>
  );
};

// Must stay below RouteComponent, which is a const and so isn't hoisted
export const Route = createFileRoute("/app/sandbox/$threadId")({
  component: RouteComponent,
});
