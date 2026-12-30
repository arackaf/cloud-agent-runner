import { createServerFn } from "@tanstack/react-start";

import { deleteGithubRepository, getGithubRepositories } from "../data/github-repositories";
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
