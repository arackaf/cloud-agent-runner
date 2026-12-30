import { createServerFn } from "@tanstack/react-start";

import { deleteGithubRepository, getGithubRepositories } from "../data/github-repositories";
import { requireUserId } from "#/lib/server-auth";

export const getGithubRepositoriesServerFn = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const userId = requireUserId(context);

  return getGithubRepositories(context.db, userId);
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

export { getGithubRepositoriesQueryOptions } from "./github-repositories-query-options";
