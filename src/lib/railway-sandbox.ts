import { createSecrets, defineSandbox, defineWorkspace, githubRepo } from "@tanstack/ai-sandbox";
import { railwaySandbox } from "@tanstack/ai-sandbox-railway";

export const sandboxRailway = (
  anthropicApiKey: string,
  ghToken: string,
  railwayToken: string,
  railwayEnvironmentId: string,
  repoUrl: string,
) => {
  return defineSandbox({
    id: "repo-agent",
    // Workers throws "Illegal invocation" when fetch is called as a method of another object (the railway SDK does config.fetch(...))
    provider: railwaySandbox({
      fetch: (...args) => fetch(...args),
      token: railwayToken,
      // Tokens made in a project's settings are project tokens; the SDK assumes an account token unless told
      authType: "project-token",
      environmentId: railwayEnvironmentId,
    }),
    workspace: defineWorkspace({
      source: githubRepo({
        repo: repoUrl,
        auth: { token: ghToken },
      }),
      setup: ["npm install"],
      secrets: createSecrets({
        ANTHROPIC_API_KEY: anthropicApiKey,
        GH_TOKEN: ghToken,
      }),
      instructions:
        "Accomplish the user's request and create a pull request. To publish work: run `gh auth setup-git` once, then `git push -u origin <branch>` and `gh pr create`. GH_TOKEN is already in the environment.",
    }),
    lifecycle: { reuse: "thread" },
  });
};
