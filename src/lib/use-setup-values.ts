import { useMemo } from "react";

import type { SetupValues } from "#/data/setup-values";

export function useSetupValues({ apiKeys, vercel, railway }: SetupValues) {
  return useMemo(() => {
    const gitHubKey = apiKeys.find(v => v.apiKeyType === "github") ?? null;
    const cloudflareToken =
      apiKeys.find(v => v.apiKeyType === "deployment-provider" && v.deploymentProvider === "cloudflare")?.value ?? null;

    const harnessKeys = apiKeys.filter(v => v.apiKeyType === "harness");
    const anthropicKeys = harnessKeys.filter(v => v.harnessProvider === "anthropic");
    const codexKeys = harnessKeys.filter(v => v.harnessProvider === "codex");

    const harnessComplete = harnessKeys.length > 0;
    const sandboxComplete = vercel.length > 0 || railway.length > 0;
    const setupComplete = Boolean(gitHubKey) && harnessComplete && sandboxComplete;

    return {
      gitHubKey,
      cloudflareToken,
      anthropicKeys,
      codexKeys,
      vercel,
      railway,
      harnessComplete,
      sandboxComplete,
      setupComplete,
    };
  }, [apiKeys, vercel, railway]);
}
