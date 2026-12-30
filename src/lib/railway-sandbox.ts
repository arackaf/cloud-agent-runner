import { createSecrets, defineSandbox, defineWorkspace, githubRepo } from "@tanstack/ai-sandbox";
import { railwaySandbox } from "@tanstack/ai-sandbox-railway";

export const sandboxRailway = (
  anthropicApiKey: string,
  ghToken: string,
  railwayToken: string,
  railwayEnvironmentId: string,
  repoUrl: string,
) =>
  defineSandbox({
    id: "repo-agent",
    // Workers throws "Illegal invocation" when fetch is called as a method of another object (the railway SDK does config.fetch(...))
    provider: railwaySandbox({
      fetch: (...args) => fetch(...args),
      token: railwayToken,
      environmentId: railwayEnvironmentId,
    }),
    workspace: defineWorkspace({
      source: githubRepo({
        repo: repoUrl,
        // Needed to clone private repos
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
