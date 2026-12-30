import type { FC } from "react";
import { createFileRoute, Link, type ErrorComponentProps, type SearchSchemaInput } from "@tanstack/react-router";

import { ActiveSandbox } from "#/components/sandboxes/ActiveSandbox";

// The API reads these same query params
const labels = {
  "sandbox-credentials": "sandbox credentials",
  "anthropic-credentials": "harness credentials",
  "gh-credentials": "GitHub token",
  "gh-repo": "GitHub repository",
};

type SandboxSearch = Record<keyof typeof labels, number>;

const names = Object.keys(labels) as (keyof SandboxSearch)[];

const isId = (value: unknown) => Number.isSafeInteger(value) && Number(value) > 0;

const SandboxError: FC<ErrorComponentProps> = ({ error }) => {
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <h1 className="text-2xl font-semibold">Sandbox</h1>
      <div className="flex flex-col gap-2">
        <p role="alert" className="text-sm text-destructive">
          {error instanceof Error ? error.message : "Something went wrong. Please try again."}
        </p>
        <Link to="/app/sandbox/new" className="text-blue-500 underline">
          Start a new sandbox
        </Link>
      </div>
    </div>
  );
};

export const Route = createFileRoute("/app/sandbox/$threadId")({
  // SearchSchemaInput lets links leave these out (Resume doesn't have them yet), but they're required to render
  validateSearch: (search: Partial<SandboxSearch> & SearchSchemaInput): SandboxSearch => {
    const missing = names.filter(name => !isId(search[name]));
    if (missing.length > 0) {
      throw new Error(`Missing or invalid: ${missing.map(name => labels[name]).join(", ")}`);
    }

    return Object.fromEntries(names.map(name => [name, search[name]])) as SandboxSearch;
  },
  component: RouteComponent,
  errorComponent: SandboxError,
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
