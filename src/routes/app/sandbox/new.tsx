import { useId, type FC } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Label } from "#/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "#/components/ui/select";
import { useSetupValues } from "#/lib/use-setup-values";
import { getGithubRepositoriesQueryOptions } from "#/server-functions/github-repositories";
import { getSetupValuesQueryOptions } from "#/server-functions/setup-values";

export const Route = createFileRoute("/app/sandbox/new")({
  loader: ({ context }) => {
    const { queryClient } = context;

    // Prefetch without blocking navigation; useSuspenseQuery surfaces any error
    queryClient.query(getSetupValuesQueryOptions()).catch(() => {});
    queryClient.query(getGithubRepositoriesQueryOptions()).catch(() => {});
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { data: setupValues } = useSuspenseQuery(getSetupValuesQueryOptions());
  const { data: repositories } = useSuspenseQuery(getGithubRepositoriesQueryOptions());
  const { railway, vercel, anthropicKeys, codexKeys } = useSetupValues(setupValues);
  const githubKeys = setupValues.apiKeys.filter(key => key.apiKeyType === "github");

  return (
    <div className="flex max-w-md flex-col gap-8">
      <h1 className="text-2xl font-semibold">New Sandbox</h1>
      <div className="flex flex-col gap-4">
        <SelectField
          label="Sandbox credentials"
          placeholder="Select sandbox credentials"
          // Railway and Vercel ids come from different tables, so they can overlap
          options={[
            ...railway.map(({ id, name }) => ({ value: `railway:${id}`, label: `Railway: ${name || "Untitled"}` })),
            ...vercel.map(({ id, name }) => ({ value: `vercel:${id}`, label: `Vercel: ${name || "Untitled"}` })),
          ]}
        />
        <SelectField
          label="Harness credentials"
          placeholder="Select harness credentials"
          options={[
            ...anthropicKeys.map(({ id, name }) => ({ value: `${id}`, label: `Anthropic: ${name || "Untitled"}` })),
            ...codexKeys.map(({ id, name }) => ({ value: `${id}`, label: `Codex: ${name || "Untitled"}` })),
          ]}
        />
        <SelectField
          label="GitHub token"
          placeholder="Select a GitHub token"
          options={githubKeys.map(({ id, name }) => ({ value: `${id}`, label: name || "Untitled" }))}
        />
        <SelectField
          label="GitHub repository"
          placeholder="Select a GitHub repository"
          options={repositories.map(({ id, owner, name }) => ({ value: `${id}`, label: `${owner}/${name}` }))}
        />
      </div>
    </div>
  );
}

type SelectFieldProps = {
  label: string;
  placeholder: string;
  options: { value: string; label: string }[];
};

const SelectField: FC<SelectFieldProps> = ({ label, placeholder, options }) => {
  const id = useId();

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {/* items lets the trigger show the selected option's label rather than its value */}
      <Select items={options} disabled={options.length === 0}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder={options.length === 0 ? "None saved" : placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
};
