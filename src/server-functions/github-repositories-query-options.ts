import { queryOptions } from "@tanstack/react-query";

import { getGithubRepositoriesServerFn } from "./github-repositories";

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
