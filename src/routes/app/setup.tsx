import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/app/setup")({
  component: RouteComponent,
});

function RouteComponent() {
  return <h1 className="text-2xl font-semibold">Account Setup</h1>;
}
