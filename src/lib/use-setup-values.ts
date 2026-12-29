import { useMemo } from "react";

import type { SetupValues } from "#/data/setup-values";

export type HarnessValue = {
  provider: NonNullable<SetupValues["apiKeys"][number]["harnessProvider"]>;
  value: string;
};

export function useSetupValues({ apiKeys, vercel, railway }: SetupValues) {
  return useMemo(() => {
    const gitHubToken = apiKeys.find(v => v.apiKeyType === "github")?.value ?? null;
    const cloudflareToken =
      apiKeys.find(v => v.apiKeyType === "deployment-provider" && v.deploymentProvider === "cloudflare")?.value ?? null;

    const vercelToken = vercel?.vercelToken ?? null;
    const vercelTeamId = vercel?.vercelTeamId ?? null;
    const vercelProjectId = vercel?.vercelProjectId ?? null;
    const railwayToken = railway?.railwayToken ?? null;
    const railwayEnvironmentId = railway?.railwayEnvironmentId ?? null;

    const harnessProviders = apiKeys.flatMap<HarnessValue>(v =>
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
  }, [apiKeys, vercel, railway]);
}
