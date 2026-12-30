import type { ReactNode } from "react";

export const GitHubInstructions: ReactNode = (
  <div className="flex flex-col gap-2">
    <p>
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
    </p>
  </div>
);
