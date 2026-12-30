import type { FC } from "react";
import { createFileRoute } from "@tanstack/react-router";

const RouteComponent: FC = () => {
  return <h1 className="text-2xl font-semibold">New Sandbox</h1>;
};

// Must stay below RouteComponent, which is a const and so isn't hoisted
export const Route = createFileRoute("/app/new-sandbox")({
  component: RouteComponent,
});
