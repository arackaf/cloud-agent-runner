import { useId, useState, type FC, type SubmitEvent } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";

import { LinkRepositoriesDialog } from "#/components/dashboard/LinkRepositoriesDialog";
import { SetupIncomplete } from "#/components/setup/SetupIncomplete";
import { Button } from "#/components/ui/button";
import { Label } from "#/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "#/components/ui/select";
import type { GithubRepository } from "#/data/github-repositories";
import type { SetupValues } from "#/data/setup-values";
import { useSetupValues } from "#/lib/use-setup-values";
import { getGithubRepositoriesQueryOptions } from "#/server-functions/github-repositories";
import { createThreadServerFn } from "#/server-functions/sandboxes";
import { getSetupValuesQueryOptions } from "#/server-functions/setup-values";

export const Route = createFileRoute("/app/sandbox/new")({
  loader: ({ context }) => {
    console.log("A");
    const { queryClient } = context;
    console.log("B");

    // Prefetch without blocking navigation; useSuspenseQuery surfaces any error
    queryClient.query(getSetupValuesQueryOptions()).catch(() => {});
    console.log("C");
    queryClient.query(getGithubRepositoriesQueryOptions()).catch(() => {});
    console.log("D");
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { data: setupValues } = useSuspenseQuery(getSetupValuesQueryOptions());
  const { data: repositories } = useSuspenseQuery(getGithubRepositoriesQueryOptions());
  const { setupComplete, railway, anthropicKeys } = useSetupValues(setupValues);
  // Vercel and Codex count towards setupComplete, but sandboxes can't use them yet
  const canStart = setupComplete && railway.length > 0 && anthropicKeys.length > 0;

  return (
    <div className="flex max-w-md flex-col gap-8">
      <h1 className="text-2xl font-semibold">New Sandbox</h1>
      {!canStart ? (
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
  const navigate = useNavigate();
  const { railway, anthropicKeys } = useSetupValues(setupValues);
  const githubKeys = setupValues.apiKeys.filter(key => key.apiKeyType === "github");

  const [isStarting, setIsStarting] = useState(false);
  const [isError, setIsError] = useState(false);

  const onSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const getId = (name: string) => Number(formData.get(name));

    setIsStarting(true);
    setIsError(false);

    try {
      const threadId = await createThreadServerFn({
        data: {
          railwaySetupId: getId("sandbox-credentials"),
          anthropicKeyId: getId("anthropic-credentials"),
          githubKeyId: getId("gh-credentials"),
          githubRepositoryId: getId("gh-repo"),
        },
      });
      await navigate({ to: "/app/sandbox/$threadId", params: { threadId } });
    } catch {
      setIsError(true);
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit}>
      <SelectField
        name="sandbox-credentials"
        label="Sandbox credentials"
        options={railway.map(({ id, name }) => ({ value: `${id}`, label: `Railway: ${name || "Untitled"}` }))}
      />
      <SelectField
        name="anthropic-credentials"
        label="Harness credentials"
        options={anthropicKeys.map(({ id, name }) => ({ value: `${id}`, label: `Anthropic: ${name || "Untitled"}` }))}
      />
      <SelectField
        name="gh-credentials"
        label="GitHub token"
        options={githubKeys.map(({ id, name }) => ({ value: `${id}`, label: name || "Untitled" }))}
      />
      <SelectField
        name="gh-repo"
        label="GitHub repository"
        options={repositories.map(({ id, owner, name }) => ({ value: `${id}`, label: `${owner}/${name}` }))}
      />
      {isError && (
        <p role="alert" className="text-sm text-destructive">
          Could not start the sandbox. Please try again.
        </p>
      )}
      <Button type="submit" className="no-shift cursor-pointer self-start" disabled={isStarting}>
        {isStarting && <LoaderCircle className="animate-spin" />}
        Start Sandbox
      </Button>
    </form>
  );
};

type SelectFieldProps = {
  /** Key of the selected value in the form data. */
  name: string;
  label: string;
  /** Must have at least one. The first is selected by default. */
  options: { value: string; label: string }[];
};

const SelectField: FC<SelectFieldProps> = ({ name, label, options }) => {
  const id = useId();

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {/* items lets the trigger show the selected option's label rather than its value */}
      <Select name={name} items={options} defaultValue={options[0].value}>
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
