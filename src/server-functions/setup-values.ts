import { createServerFn } from "@tanstack/react-start";

import { getSetupValues, saveSetupValues, type SetupValueInput } from "../data/setup-values";
import { harnessProvider, sandboxProvider } from "../drizzle/schema";
import { requireUserId } from "#/lib/server-auth";

export const getSetupValuesServerFn = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const userId = requireUserId(context);

  return getSetupValues(context.db, userId);
});

// Rebuilds each input from known fields only, so a client can't set other columns (e.g. userId)
function parseSetupValueInput(input: SetupValueInput): SetupValueInput {
  const value = typeof input?.value === "string" ? input.value.trim() : "";
  if (!value) {
    throw new Error("A value is required");
  }

  if (input.apiKeyType === "github") {
    return { apiKeyType: "github", value };
  }
  if (input.apiKeyType === "harness" && harnessProvider.enumValues.includes(input.harnessProvider)) {
    return { apiKeyType: "harness", harnessProvider: input.harnessProvider, value };
  }
  if (input.apiKeyType === "sandbox" && sandboxProvider.enumValues.includes(input.sandboxProvider)) {
    return { apiKeyType: "sandbox", sandboxProvider: input.sandboxProvider, value };
  }
  throw new Error("Unknown setup value");
}

export const saveSetupValuesServerFn = createServerFn({ method: "POST" })
  .validator((inputs: SetupValueInput[]) => {
    if (!Array.isArray(inputs) || inputs.length === 0) {
      throw new Error("At least one value is required");
    }
    return inputs.map(parseSetupValueInput);
  })
  .handler(async ({ context, data }) => {
    const userId = requireUserId(context);

    await saveSetupValues(context.db, userId, data);
  });

export { getSetupValuesQueryOptions } from "./setup-values-query-options";
