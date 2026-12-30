import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/app/sandbox/$threadId")({
  component: RouteComponent,
});

function RouteComponent() {
  const { threadId } = Route.useParams();

  return (
    <div className="flex max-w-md flex-col gap-8">
      <h1 className="text-2xl font-semibold">Sandbox</h1>
      <p className="text-sm text-muted-foreground">Thread {threadId}</p>
    </div>
  );
}
