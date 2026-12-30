import { queryOptions } from "@tanstack/react-query";

import type { SandboxesInput } from "../data/sandboxes";
import { getRecentSandboxesServerFn, getSandboxesServerFn } from "./sandboxes";

// Both keys start with "sandboxes", so invalidating ["sandboxes"] refreshes everything

export const getRecentSandboxesQueryOptions = () => {
  return queryOptions({
    queryKey: ["sandboxes", "recent"],
    queryFn: () => {
      return getRecentSandboxesServerFn();
    },
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60, // 1 hour
  });
};

export const getSandboxesQueryOptions = ({ search = "", page = 1 }: SandboxesInput = {}) => {
  return queryOptions({
    queryKey: ["sandboxes", "list", { search, page }],
    queryFn: () => {
      return getSandboxesServerFn({ data: { search, page } });
    },
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60, // 1 hour
  });
};
