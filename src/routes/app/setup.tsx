import type { FC, ReactNode } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";

import { SetupSection } from "#/components/setup/SetupSection";
import { SetupValuesForm } from "#/components/setup/SetupValuesForm";
import { useSetupValues } from "#/lib/use-setup-values";
import { getSetupValuesQueryOptions } from "#/server-functions/setup-values";

const RouteComponent: FC = () => {
  const { data } = useSuspenseQuery(getSetupValuesQueryOptions());
  const setup = useSetupValues(data);

  const hasAnthropic = setup.harnessProviders.some(h => h.provider === "anthropic");
  const hasCodex = setup.harnessProviders.some(h => h.provider === "codex");

  return (
    <div className="mx-auto flex max-w-md flex-col gap-8">
      <h1 className="text-2xl font-semibold">Account Setup</h1>

      <SetupSection
        title="GitHub"
        description="A GitHub token lets agents access your repositories."
        isSetUp={Boolean(setup.gitHubToken)}
      >
        <SetupValuesForm
          isSaved={Boolean(setup.gitHubToken)}
          fields={[{ name: "value", label: "GitHub token" }]}
          toInput={({ value }) => ({ kind: "github", value })}
        />
      </SetupSection>

      <SetupSection
        title="Harness Provider"
        description="The coding agent that does the work. Add a key for at least one."
        isSetUp={setup.harnessProviders.length > 0}
      >
        <ProviderGroup title="Anthropic" isSetUp={hasAnthropic}>
          <SetupValuesForm
            isSaved={hasAnthropic}
            fields={[{ name: "value", label: "Anthropic API key" }]}
            toInput={({ value }) => ({ kind: "harness", harnessProvider: "anthropic", value })}
          />
        </ProviderGroup>
        <ProviderGroup title="Codex" isSetUp={hasCodex}>
          <SetupValuesForm
            isSaved={hasCodex}
            fields={[{ name: "value", label: "Codex API key" }]}
            toInput={({ value }) => ({ kind: "harness", harnessProvider: "codex", value })}
          />
        </ProviderGroup>
      </SetupSection>

      <SetupSection
        title="Sandbox"
        description="Where agents run. Set up either Vercel or Railway; you don't need both."
        isSetUp={setup.vercelComplete || setup.railwayComplete}
      >
        <ProviderGroup title="Vercel" isSetUp={setup.vercelComplete}>
          <SetupValuesForm
            isSaved={setup.vercelComplete}
            savedValues={{ name: data.vercel?.name ?? "" }}
            fields={[
              { name: "name", label: "Name", secret: false, optional: true },
              { name: "vercelToken", label: "Vercel token" },
              { name: "vercelTeamId", label: "Vercel team ID", secret: false },
              { name: "vercelProjectId", label: "Vercel project ID", secret: false },
            ]}
            toInput={({ name, vercelToken, vercelTeamId, vercelProjectId }) => ({
              kind: "vercel",
              id: data.vercel?.id ?? null,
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
        <ProviderGroup title="Railway" isSetUp={setup.railwayComplete}>
          <SetupValuesForm
            isSaved={setup.railwayComplete}
            savedValues={{ name: data.railway?.name ?? "" }}
            fields={[
              { name: "name", label: "Name", secret: false, optional: true },
              { name: "railwayToken", label: "Railway token" },
              { name: "railwayEnvironmentId", label: "Railway environment ID", secret: false },
            ]}
            toInput={({ name, railwayToken, railwayEnvironmentId }) => ({
              kind: "railway",
              id: data.railway?.id ?? null,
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
