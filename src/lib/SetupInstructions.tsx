import type { ReactNode } from "react";

export const GitHubInstructions: ReactNode = (
  <div className="flex flex-col gap-2">
    Go to{" "}
    <a
      className="text-blue-500 underline"
      href="https://github.com/settings/personal-access-tokens"
      target="_blank"
      rel="noopener noreferrer"
    >
      https://github.com/settings/personal-access-tokens
    </a>{" "}
    and generate a new token.
    <br />
    <br />
    Select either “All Repositories” or “Only select repositories” (and pick the repositories you want).
    <br />
    <br />
    For permissions, choose at least “Contents” and “Pull requests” with read/write access. Metadata should
    auto-populate.
    <br />
    <br />
    <img src="/github-token-instructions.jpg" alt="GitHub token permissions" className="w-full" />
  </div>
);

export const AnthropicInstructions: ReactNode = (
  <div className="flex flex-col gap-2">
    Go to the Anthropic console{" "}
    <a
      className="text-blue-500 underline"
      href="https://platform.claude.com/settings/keys"
      target="_blank"
      rel="noopener noreferrer"
    >
      https://platform.claude.com/settings/keys
    </a>{" "}
    and generate an API key
    <br />
    <br />
    <img src="/anthropic-console.png" alt="Anthropic token permissions" className="w-full" />
  </div>
);

export const RailwayInstructions: ReactNode = (
  <div className="flex flex-col gap-2">
    <div>
      <span className="font-bold">Environment ID:</span> go to the project settings page and click Environments. It
      should look something like this:
    </div>
    <img src="/railway-env.jpg" alt="Railway environments" className="w-full" />
    Look at the URL, and copy the environment ID from the querystring.
    <br />
    <hr />
    <div>
      <span className="font-bold">Token:</span> click the tokens link on the same page, and create one.
    </div>
  </div>
);
