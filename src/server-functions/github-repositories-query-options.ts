import { queryOptions } from "@tanstack/react-query";

import { getAvailableGithubRepositoriesServerFn, getGithubRepositoriesServerFn } from "./github-repositories";

export const getGithubRepositoriesQueryOptions = () => {
  return queryOptions({
    queryKey: ["github-repositories"],
    queryFn: () => {
      return getGithubRepositoriesServerFn();
    },
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60, // 1 hour
  });
};

export const getAvailableGithubRepositoriesQueryOptions = () => {
  return queryOptions({
    queryKey: ["available-github-repositories"],
    queryFn: () => {
      return getAvailableGithubRepositoriesServerFn();
    },
    retry: false, // Most likely a bad token, which retrying won't fix
  });
};
