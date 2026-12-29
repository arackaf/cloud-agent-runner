import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/app/dashboard")({
  component: RouteComponent,
});

function RouteComponent() {
  return <h1 className="text-2xl font-semibold">Dashboard</h1>;
}
