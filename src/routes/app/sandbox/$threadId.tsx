import { createFileRoute } from "@tanstack/react-router";

import { ActiveSandbox } from "#/components/sandboxes/ActiveSandbox";

export const Route = createFileRoute("/app/sandbox/$threadId")({
  component: RouteComponent,
});

function RouteComponent() {
  const { threadId } = Route.useParams();

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <h1 className="text-2xl font-semibold">Sandbox</h1>
      <ActiveSandbox key={threadId} threadId={threadId} />
    </div>
  );
}
