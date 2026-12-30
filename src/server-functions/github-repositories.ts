import { createServerFn } from "@tanstack/react-start";

import { getGithubRepositories } from "../data/github-repositories";
import { requireUserId } from "#/lib/server-auth";

export const getGithubRepositoriesServerFn = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const userId = requireUserId(context);

  return getGithubRepositories(context.db, userId);
});

export { getGithubRepositoriesQueryOptions } from "./github-repositories-query-options";
