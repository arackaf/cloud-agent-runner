import { useMemo } from "react";

import type { setupValues } from "#/drizzle/schema";

type SetupValue = typeof setupValues.$inferSelect;
type SandboxProvider = NonNullable<SetupValue["sandboxProvider"]>;

export type HarnessValue = {
  provider: NonNullable<SetupValue["harnessProvider"]>;
  value: string;
};

export function useSetupValues(values: SetupValue[]) {
  return useMemo(() => {
    const sandboxValue = (provider: SandboxProvider) =>
      values.find(v => v.apiKeyType === "sandbox" && v.sandboxProvider === provider)?.value ?? null;

    const gitHubToken = values.find(v => v.apiKeyType === "github")?.value ?? null;
    const cloudflareToken =
      values.find(v => v.apiKeyType === "deployment-provider" && v.deploymentProvider === "cloudflare")?.value ?? null;

    const vercelToken = sandboxValue("vercel_token");
    const vercelTeamId = sandboxValue("vercel_team_id");
    const vercelProjectId = sandboxValue("vercel_project_id");
    const railwayToken = sandboxValue("railway_token");
    const railwayEnvironmentId = sandboxValue("railway_environment_id");

    const harnessProviders = values.flatMap<HarnessValue>(v =>
      v.apiKeyType === "harness" && v.harnessProvider ? [{ provider: v.harnessProvider, value: v.value }] : [],
    );

    const vercelComplete = Boolean(vercelToken && vercelTeamId && vercelProjectId);
    const railwayComplete = Boolean(railwayToken && railwayEnvironmentId);
    const setupComplete = (vercelComplete || railwayComplete) && Boolean(gitHubToken) && harnessProviders.length > 0;

    return {
      gitHubToken,
      cloudflareToken,
      vercelToken,
      vercelTeamId,
      vercelProjectId,
      railwayToken,
      railwayEnvironmentId,
      harnessProviders,
      vercelComplete,
      railwayComplete,
      setupComplete,
    };
  }, [values]);
}
