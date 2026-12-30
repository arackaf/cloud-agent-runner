import type { FC, ReactNode } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";

import { SetupSection } from "#/components/setup/SetupSection";
import { SetupValuesForm } from "#/components/setup/SetupValuesForm";
import { SetupValuesList } from "#/components/setup/SetupValuesList";
import { useSetupValues } from "#/lib/use-setup-values";
import { getSetupValuesQueryOptions } from "#/server-functions/setup-values";
import { GitHubInstructions } from "#/lib/SetupInstructions";

// Hidden for now. Flip to true to bring them back.
const showCodex: boolean = false;
const showVercel: boolean = false;

const RouteComponent: FC = () => {
  const { data } = useSuspenseQuery(getSetupValuesQueryOptions());
  const setup = useSetupValues(data);

  return (
    <div className="mx-auto flex max-w-md flex-col gap-8">
      <h1 className="text-2xl font-semibold">Account Setup</h1>

      <SetupSection
        title="GitHub"
        description="A GitHub token lets agents access your repositories."
        isSetUp={Boolean(setup.gitHubKey)}
        instructions={GitHubInstructions}
      >
        <SetupValuesForm
          row={setup.gitHubKey}
          fields={[{ name: "value", label: "GitHub token" }]}
          toInput={({ id, name, value }) => ({ kind: "github", id, name, value })}
        />
      </SetupSection>

      <SetupSection
        title="Harness Provider"
        description={
          showCodex
            ? "The coding agent that does the work. Add a key for at least one."
            : "The coding agent that does the work. Add an Anthropic key (Codex coming soon)"
        }
        isSetUp={setup.harnessComplete}
        instructions={""}
      >
        <ProviderGroup title="Anthropic" isSetUp={setup.anthropicKeys.length > 0}>
          <SetupValuesList
            rows={setup.anthropicKeys}
            fields={[{ name: "value", label: "Anthropic API key" }]}
            toInput={({ id, name, value }) => ({ kind: "harness", harnessProvider: "anthropic", id, name, value })}
          />
        </ProviderGroup>
        {showCodex && (
          <ProviderGroup title="Codex" isSetUp={setup.codexKeys.length > 0}>
            <SetupValuesList
              rows={setup.codexKeys}
              fields={[{ name: "value", label: "Codex API key" }]}
              toInput={({ id, name, value }) => ({ kind: "harness", harnessProvider: "codex", id, name, value })}
            />
          </ProviderGroup>
        )}
      </SetupSection>

      <SetupSection
        title="Sandbox"
        description={
          showVercel
            ? "Where agents run. Set up either Vercel or Railway"
            : "Where agents run. Set up Railway (Vercel coming soon)"
        }
        isSetUp={setup.sandboxComplete}
        instructions={""}
      >
        {showVercel && (
          <>
            <ProviderGroup title="Vercel" isSetUp={setup.vercel.length > 0}>
              <SetupValuesList
                rows={setup.vercel}
                fields={[
                  { name: "vercelToken", label: "Vercel token" },
                  { name: "vercelTeamId", label: "Vercel team ID", secret: false },
                  { name: "vercelProjectId", label: "Vercel project ID", secret: false },
                ]}
                toInput={({ id, name, vercelToken, vercelTeamId, vercelProjectId }) => ({
                  kind: "vercel",
                  id,
                  name,
                  vercelToken,
                  vercelTeamId,
                  vercelProjectId,
                })}
              />
            </ProviderGroup>
            <div className="flex items-center gap-3 text-xs before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
              OR
            </div>
          </>
        )}
        <ProviderGroup title="Railway" isSetUp={setup.railway.length > 0}>
          <SetupValuesList
            rows={setup.railway}
            fields={[
              { name: "railwayToken", label: "Railway token" },
              { name: "railwayEnvironmentId", label: "Railway environment ID", secret: false },
            ]}
            toInput={({ id, name, railwayToken, railwayEnvironmentId }) => ({
              kind: "railway",
              id,
              name,
              railwayToken,
              railwayEnvironmentId,
            })}
          />
        </ProviderGroup>
      </SetupSection>
    </div>
  );
};

type ProviderGroupProps = {
  title: string;
  isSetUp: boolean;
  children: ReactNode;
};

// No red x here: a provider that isn't set up is fine as long as another one is
const ProviderGroup: FC<ProviderGroupProps> = ({ title, isSetUp, children }) => {
  return (
    <section className="flex flex-col gap-3 rounded-lg border p-4">
      <h2 className="flex items-center gap-2 font-medium text-foreground">
        {title}
        {isSetUp && <Check className="size-4 text-green-500" role="img" aria-label="Set up" />}
      </h2>
      {children}
    </section>
  );
};

// Must stay below RouteComponent, which is a const and so isn't hoisted
export const Route = createFileRoute("/app/setup")({
  loader: ({ context }) => {
    const { queryClient } = context;

    // Prefetch without blocking navigation; useSuspenseQuery surfaces any error
    queryClient.query(getSetupValuesQueryOptions()).catch(() => {});
  },
  component: RouteComponent,
});
