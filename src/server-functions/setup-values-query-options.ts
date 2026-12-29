import { queryOptions } from "@tanstack/react-query";

import { getSetupValuesServerFn } from "./setup-values";

export const getSetupValuesQueryOptions = () => {
  return queryOptions({
    queryKey: ["setup-values"],
    queryFn: () => {
      return getSetupValuesServerFn();
    },
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60, // 1 hour
  });
};
