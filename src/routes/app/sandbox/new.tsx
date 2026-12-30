import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/app/sandbox/new")({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/app/sandbox/new"!</div>;
}
