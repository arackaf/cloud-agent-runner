import { createServerFn } from "@tanstack/react-start";

import { getSetupValues, saveSetupValues, type SetupValueInput } from "../data/setup-values";
import { harnessProvider } from "../drizzle/schema";
import { requireUserId } from "#/lib/server-auth";

export const getSetupValuesServerFn = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const userId = requireUserId(context);

  return getSetupValues(context.db, userId);
});

function requireText(value: unknown): string {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) {
    throw new Error("All values are required");
  }
  return text;
}

function optionalText(value: unknown): string | null {
  return typeof value === "string" ? value.trim() || null : null;
}

function optionalId(value: unknown): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new Error("Invalid id");
  }
  return value;
}

// Rebuilds the input from known fields only, so a client can't set other columns (e.g. userId)
function parseSetupValueInput(input: SetupValueInput): SetupValueInput {
  switch (input?.kind) {
    case "github":
      return { kind: "github", value: requireText(input.value) };
    case "harness":
      if (!harnessProvider.enumValues.includes(input.harnessProvider)) {
        throw new Error("Unknown harness provider");
      }
      return { kind: "harness", harnessProvider: input.harnessProvider, value: requireText(input.value) };
    case "vercel":
      return {
        kind: "vercel",
        id: optionalId(input.id),
        name: optionalText(input.name),
        vercelToken: requireText(input.vercelToken),
        vercelTeamId: requireText(input.vercelTeamId),
        vercelProjectId: requireText(input.vercelProjectId),
      };
    case "railway":
      return {
        kind: "railway",
        id: optionalId(input.id),
        name: optionalText(input.name),
        railwayToken: requireText(input.railwayToken),
        railwayEnvironmentId: requireText(input.railwayEnvironmentId),
      };
    default:
      throw new Error("Unknown setup value");
  }
}

export const saveSetupValuesServerFn = createServerFn({ method: "POST" })
  .validator(parseSetupValueInput)
  .handler(async ({ context, data }) => {
    const userId = requireUserId(context);

    await saveSetupValues(context.db, userId, data);
  });

export { getSetupValuesQueryOptions } from "./setup-values-query-options";
