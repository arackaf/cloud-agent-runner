import { and, eq } from "drizzle-orm";

import { setupValues } from "../drizzle/schema";
import type { DB } from "./db";

type SetupValue = typeof setupValues.$inferSelect;

export type SetupValueKey =
  | { apiKeyType: "github" }
  | { apiKeyType: "harness"; harnessProvider: NonNullable<SetupValue["harnessProvider"]> }
  | { apiKeyType: "sandbox"; sandboxProvider: NonNullable<SetupValue["sandboxProvider"]> };

export type SetupValueInput = SetupValueKey & { value: string };

export function getSetupValues(db: DB, userId: string) {
  return db.select().from(setupValues).where(eq(setupValues.userId, userId));
}

/** Replaces any existing value for each key. All values are saved, or none are. */
export async function saveSetupValues(db: DB, userId: string, inputs: SetupValueInput[]) {
  await db.transaction(async tx => {
    for (const input of inputs) {
      await tx
        .delete(setupValues)
        .where(
          and(
            eq(setupValues.userId, userId),
            eq(setupValues.apiKeyType, input.apiKeyType),
            input.apiKeyType === "harness" ? eq(setupValues.harnessProvider, input.harnessProvider) : undefined,
            input.apiKeyType === "sandbox" ? eq(setupValues.sandboxProvider, input.sandboxProvider) : undefined,
          ),
        );
      await tx.insert(setupValues).values({ ...input, userId });
    }
  });
}
