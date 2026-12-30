import { createServerFn } from "@tanstack/react-start";

import {
  deleteGithubRepository,
  getGithubRepositories,
  linkGithubRepositories,
  type GithubRepositoryInput,
} from "../data/github-repositories";
import { fetchGithubRepositories } from "../data/github-api";
import { getGithubToken } from "../data/setup-values";
import { requireUserId } from "#/lib/server-auth";

export const getGithubRepositoriesServerFn = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const userId = requireUserId(context);

  return getGithubRepositories(context.db, userId);
});

/** The repos the user could link, read from GitHub with their saved token. */
export const getAvailableGithubRepositoriesServerFn = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const userId = requireUserId(context);
  const token = await getGithubToken(context.db, userId);

  if (!token) {
    throw new Error("No GitHub token saved");
  }

  return fetchGithubRepositories(token);
});

function requireText(value: unknown): string {
  if (typeof value !== "string" || !value) {
    throw new Error("Invalid repository");
  }
  return value;
}

// Rebuilds each row from known fields only, so a client can't set other columns (e.g. userId)
function parseRepositories(repositories: GithubRepositoryInput[]): GithubRepositoryInput[] {
  if (!Array.isArray(repositories) || repositories.length === 0) {
    throw new Error("At least one repository is required");
  }

  return repositories.map(repository => {
    const url = requireText(repository?.url);
    // Rendered as a link, so don't accept arbitrary URLs
    if (!url.startsWith("https://github.com/")) {
      throw new Error("Invalid repository");
    }
    return { owner: requireText(repository.owner), name: requireText(repository.name), url };
  });
}

export const linkGithubRepositoriesServerFn = createServerFn({ method: "POST" })
  .validator(parseRepositories)
  .handler(async ({ context, data }) => {
    const userId = requireUserId(context);

    await linkGithubRepositories(context.db, userId, data);
  });

function parseId(id: number): number {
  if (!Number.isInteger(id)) {
    throw new Error("Invalid id");
  }
  return id;
}

export const deleteGithubRepositoryServerFn = createServerFn({ method: "POST" })
  .validator(parseId)
  .handler(async ({ context, data: id }) => {
    const userId = requireUserId(context);

    await deleteGithubRepository(context.db, userId, id);
  });

export {
  getAvailableGithubRepositoriesQueryOptions,
  getGithubRepositoriesQueryOptions,
} from "./github-repositories-query-options";
