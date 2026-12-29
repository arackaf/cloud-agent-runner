import { createServerFn } from "@tanstack/react-start";

import { getSetupValues } from "../data/setup-values";
import { requireUserId } from "#/lib/server-auth";

export const getSetupValuesServerFn = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const userId = requireUserId(context);

  return getSetupValues(context.db, userId);
});

export { getSetupValuesQueryOptions } from "./setup-values-query-options";
