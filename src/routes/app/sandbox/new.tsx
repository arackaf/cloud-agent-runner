import { useId, type FC } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { LinkRepositoriesDialog } from "#/components/dashboard/LinkRepositoriesDialog";
import { SetupIncomplete } from "#/components/setup/SetupIncomplete";
import { Label } from "#/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "#/components/ui/select";
import type { GithubRepository } from "#/data/github-repositories";
import type { SetupValues } from "#/data/setup-values";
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
  const { setupComplete } = useSetupValues(setupValues);

  return (
    <div className="flex max-w-md flex-col gap-8">
      <h1 className="text-2xl font-semibold">New Sandbox</h1>
      {!setupComplete ? (
        <SetupIncomplete />
      ) : repositories.length === 0 ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">Link at least one GitHub repo.</p>
          <LinkRepositoriesDialog linkedRepositories={repositories} />
        </div>
      ) : (
        <SandboxOptions setupValues={setupValues} repositories={repositories} />
      )}
    </div>
  );
}

type SandboxOptionsProps = {
  setupValues: SetupValues;
  repositories: GithubRepository[];
};

/** Only rendered once there's at least one option for every select. */
const SandboxOptions: FC<SandboxOptionsProps> = ({ setupValues, repositories }) => {
  const { railway, vercel, anthropicKeys, codexKeys } = useSetupValues(setupValues);
  const githubKeys = setupValues.apiKeys.filter(key => key.apiKeyType === "github");

  return (
    <div className="flex flex-col gap-4">
      <SelectField
        label="Sandbox credentials"
        // Railway and Vercel ids come from different tables, so they can overlap
        options={[
          ...railway.map(({ id, name }) => ({ value: `railway:${id}`, label: `Railway: ${name || "Untitled"}` })),
          ...vercel.map(({ id, name }) => ({ value: `vercel:${id}`, label: `Vercel: ${name || "Untitled"}` })),
        ]}
      />
      <SelectField
        label="Harness credentials"
        options={[
          ...anthropicKeys.map(({ id, name }) => ({ value: `${id}`, label: `Anthropic: ${name || "Untitled"}` })),
          ...codexKeys.map(({ id, name }) => ({ value: `${id}`, label: `Codex: ${name || "Untitled"}` })),
        ]}
      />
      <SelectField
        label="GitHub token"
        options={githubKeys.map(({ id, name }) => ({ value: `${id}`, label: name || "Untitled" }))}
      />
      <SelectField
        label="GitHub repository"
        options={repositories.map(({ id, owner, name }) => ({ value: `${id}`, label: `${owner}/${name}` }))}
      />
    </div>
  );
};

type SelectFieldProps = {
  label: string;
  /** Must have at least one. The first is selected by default. */
  options: { value: string; label: string }[];
};

const SelectField: FC<SelectFieldProps> = ({ label, options }) => {
  const id = useId();

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {/* items lets the trigger show the selected option's label rather than its value */}
      <Select items={options} defaultValue={options[0].value}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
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
