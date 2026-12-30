import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/app/new-sandbox")({
  component: RouteComponent,
});

function RouteComponent() {
  return <h1 className="text-2xl font-semibold">New Sandbox</h1>;
}
