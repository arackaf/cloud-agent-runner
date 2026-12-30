import { queryOptions } from "@tanstack/react-query";

import { getSandboxesServerFn } from "./sandboxes";

export const getSandboxesQueryOptions = () => {
  return queryOptions({
    queryKey: ["sandboxes"],
    queryFn: () => {
      return getSandboxesServerFn();
    },
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60, // 1 hour
  });
};
